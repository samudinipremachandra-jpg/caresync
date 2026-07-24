const { Appointment } = require('../models/Appointment');
const { Patient } = require('../models/Patient');

// @desc    Get all appointments (Filtered by role)
// @route   GET /api/appointments
// @access  Private
const getAppointments = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'doctor') {
      query = { doctor: req.user._id };
    } else if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient) {
        return res.status(404).json({ message: 'Patient profile not found' });
      }
      query = { patient: patient._id };
    }

    const appointments = await Appointment.find(query)
      .populate('patient')
      .populate('doctor', 'name email specialty')
      .sort('date time');

    res.json(appointments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Book a new appointment
// @route   POST /api/appointments
// @access  Private
const createAppointment = async (req, res) => {
  const { doctorId, date, time, reason, notes } = req.body;

  try {
    let patientId = req.body.patientId;

    // If booked by a patient, force it to be their own patient profile ID
    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient) {
        return res.status(404).json({ message: 'Patient profile not found' });
      }
      patientId = patient._id;
    }

    if (!patientId || !doctorId || !date || !time || !reason) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Check duplicate slot for doctor
    const slotTaken = await Appointment.findOne({
      doctor: doctorId,
      date,
      time,
      status: 'Scheduled'
    });

    if (slotTaken) {
      return res.status(400).json({ message: 'This slot is already booked for the selected doctor' });
    }

    const appointment = await Appointment.create({
      patient: patientId,
      doctor: doctorId,
      date,
      time,
      reason,
      notes: notes || '',
      status: 'Scheduled'
    });

    res.status(201).json(appointment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update appointment status/notes
// @route   PUT /api/appointments/:id
// @access  Private (Doctor/Admin)
const updateAppointment = async (req, res) => {
  const { status, notes } = req.body;

  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Auth check: Doctor can only update their own appointments
    if (req.user.role === 'doctor' && appointment.doctor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to modify this appointment' });
    }

    if (req.body.date || req.body.time) {
      const checkDate = req.body.date || appointment.date;
      const checkTime = req.body.time || appointment.time;
      const slotTaken = await Appointment.findOne({
        doctor: appointment.doctor,
        date: checkDate,
        time: checkTime,
        status: 'Scheduled'
      });
      if (slotTaken && slotTaken._id.toString() !== req.params.id.toString()) {
        return res.status(400).json({ message: 'This date/time slot is already booked for this doctor' });
      }
    }

    const updated = await Appointment.findByIdAndUpdate(
      req.params.id,
      {
        status: status || appointment.status,
        notes: notes !== undefined ? notes : appointment.notes,
        date: req.body.date || appointment.date,
        time: req.body.time || appointment.time
      },
      { new: true }
    );

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAppointments,
  createAppointment,
  updateAppointment
};
