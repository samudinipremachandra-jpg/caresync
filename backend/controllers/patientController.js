const { Patient } = require('../models/Patient');
const { Record } = require('../models/Record');
const { User } = require('../models/User');

// @desc    Get all patients
// @route   GET /api/patients
// @access  Private (Doctor/Admin)
const getPatients = async (req, res) => {
  try {
    const patients = await Patient.find({}).populate('user', 'name email');
    res.json(patients);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get patient by ID
// @route   GET /api/patients/:id
// @access  Private (Self/Doctor/Admin)
const getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('user', 'name email')
      .populate('assignedDoctor', 'name specialty email');

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Authorization check: Patients can only view their own profile
    if (req.user.role === 'patient') {
      const selfPatient = await Patient.findOne({ user: req.user._id });
      if (!selfPatient || selfPatient._id.toString() !== req.params.id) {
        return res.status(403).json({ message: 'Not authorized to view other patient profiles' });
      }
    }

    res.json(patient);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update patient profile
// @route   PUT /api/patients/:id
// @access  Private (Doctor/Admin)
const updatePatient = async (req, res) => {
  const { age, gender, bloodType, allergies, currentCondition, assignedDoctor } = req.body;

  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const updated = await Patient.findByIdAndUpdate(
      req.params.id,
      {
        age: age !== undefined ? age : patient.age,
        gender: gender || patient.gender,
        bloodType: bloodType || patient.bloodType,
        allergies: allergies || patient.allergies,
        currentCondition: currentCondition || patient.currentCondition,
        assignedDoctor: assignedDoctor || patient.assignedDoctor
      },
      { new: true }
    );

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add new vitals reading
// @route   POST /api/patients/:id/vitals
// @access  Private (Patient/Doctor)
const addPatientVitals = async (req, res) => {
  const { heartRate, bloodPressureSystolic, bloodPressureDiastolic, oxygenLevel, temperature } = req.body;

  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Verify ownership if patient
    if (req.user.role === 'patient') {
      const selfPatient = await Patient.findOne({ user: req.user._id });
      if (!selfPatient || selfPatient._id.toString() !== req.params.id) {
        return res.status(403).json({ message: 'Not authorized' });
      }
    }

    const vitalReading = {
      heartRate: Number(heartRate),
      bloodPressureSystolic: Number(bloodPressureSystolic),
      bloodPressureDiastolic: Number(bloodPressureDiastolic),
      oxygenLevel: Number(oxygenLevel),
      temperature: Number(temperature),
      recordedAt: new Date().toISOString()
    };

    // Mongoose push vitals, limit history to last 50 entries to avoid bloating
    const updatedHistory = [...(patient.vitalsHistory || [])];
    updatedHistory.push(vitalReading);
    if (updatedHistory.length > 50) {
      updatedHistory.shift();
    }

    const updatedPatient = await Patient.findByIdAndUpdate(
      req.params.id,
      { vitalsHistory: updatedHistory, currentCondition: req.body.currentCondition || patient.currentCondition },
      { new: true }
    );

    res.status(201).json(updatedPatient);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get patient medical records (prescriptions, lab tests, bills)
// @route   GET /api/patients/:id/records
// @access  Private (Self/Doctor/Admin)
const getPatientRecords = async (req, res) => {
  try {
    // Authorization check
    if (req.user.role === 'patient') {
      const selfPatient = await Patient.findOne({ user: req.user._id });
      if (!selfPatient || selfPatient._id.toString() !== req.params.id) {
        return res.status(403).json({ message: 'Not authorized' });
      }
    }

    const records = await Record.find({ patient: req.params.id })
      .populate('doctor', 'name specialty')
      .sort('-createdAt');
    res.json(records);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create patient medical record (prescription/lab/invoice)
// @route   POST /api/patients/:id/records
// @access  Private (Doctor/Admin)
const createPatientRecord = async (req, res) => {
  const { type, title, details } = req.body;

  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Role check: Only doctors can prescribe, only admins can invoice, but doctors/admins can add lab reports
    if (type === 'Prescription' && req.user.role !== 'doctor') {
      return res.status(403).json({ message: 'Only doctors can write prescriptions' });
    }
    if (type === 'Invoice' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can issue invoices' });
    }

    const newRecord = await Record.create({
      patient: req.params.id,
      doctor: req.user._id, // issuer
      type,
      title,
      details,
      date: new Date().toISOString()
    });

    res.status(201).json(newRecord);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Toggle patient bed admission
// @route   POST /api/patients/:id/admission
// @access  Private (Self/Doctor/Admin)
const togglePatientAdmission = async (req, res) => {
  const { isAdmitted } = req.body;
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    // Auth check
    if (req.user.role === 'patient') {
      const selfPatient = await Patient.findOne({ user: req.user._id });
      if (!selfPatient || selfPatient._id.toString() !== req.params.id) {
        return res.status(403).json({ message: 'Not authorized' });
      }
    }
    
    const updated = await Patient.findByIdAndUpdate(
      req.params.id,
      { isAdmitted: Boolean(isAdmitted) },
      { new: true }
    );
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getPatients,
  getPatientById,
  updatePatient,
  addPatientVitals,
  getPatientRecords,
  createPatientRecord,
  togglePatientAdmission
};
