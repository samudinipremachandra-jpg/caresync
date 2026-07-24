const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

// Load env variables
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

const { dbConnect, isMock } = require('../config/db');
const { User } = require('../models/User');
const { Patient } = require('../models/Patient');
const { Appointment } = require('../models/Appointment');
const { Record } = require('../models/Record');
const mockDb = require('./mockDbStore');

const seedData = async () => {
  try {
    // 1. Connect to Database
    await dbConnect();

    console.log('Clearing database...');
    if (isMock()) {
      mockDb.reset();
    } else {
      await User.deleteMany({});
      await Patient.deleteMany({});
      await Appointment.deleteMany({});
      await Record.deleteMany({});
    }

    console.log('Seeding users...');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // Seed Users (Admin, Doctors, Patient Users)
    const adminUser = await User.create({
      name: 'System Administrator',
      email: 'admin@caresync.com',
      password: hashedPassword,
      role: 'admin'
    });

    const doc1 = await User.create({
      name: 'Dr. Sarah Jenkins',
      email: 'sarah.j@caresync.com',
      password: hashedPassword,
      role: 'doctor',
      specialty: 'Cardiology'
    });

    const doc2 = await User.create({
      name: 'Dr. Marcus Vance',
      email: 'marcus.v@caresync.com',
      password: hashedPassword,
      role: 'doctor',
      specialty: 'Neurology'
    });

    const doc3 = await User.create({
      name: 'Dr. Helena Cho',
      email: 'helena.c@caresync.com',
      password: hashedPassword,
      role: 'doctor',
      specialty: 'Pediatrics'
    });

    const patUser1 = await User.create({
      name: 'John Doe',
      email: 'patient@caresync.com', // Primary patient account for login demo
      password: hashedPassword,
      role: 'patient'
    });

    const patUser2 = await User.create({
      name: 'Jane Smith',
      email: 'jane.smith@caresync.com',
      password: hashedPassword,
      role: 'patient'
    });

    const patUser3 = await User.create({
      name: 'Robert Johnson',
      email: 'robert.j@caresync.com',
      password: hashedPassword,
      role: 'patient'
    });

    console.log('Seeding patients details...');
    // Create vital history generators
    const generateVitals = (bpSysBase, bpDiaBase, hrBase, oxBase, tempBase, count = 10) => {
      const history = [];
      const now = new Date();
      for (let i = count; i >= 0; i--) {
        const recordedAt = new Date(now.getTime() - i * 60 * 60 * 1000 * 4); // every 4 hours
        // add some random fluctuation
        const heartRate = Math.floor(hrBase + (Math.random() * 10 - 5));
        const bloodPressureSystolic = Math.floor(bpSysBase + (Math.random() * 14 - 7));
        const bloodPressureDiastolic = Math.floor(bpDiaBase + (Math.random() * 10 - 5));
        const oxygenLevel = Math.min(100, Math.floor(oxBase + (Math.random() * 3 - 1)));
        const temperature = parseFloat((tempBase + (Math.random() * 1.2 - 0.6)).toFixed(1));
        history.push({
          heartRate,
          bloodPressureSystolic,
          bloodPressureDiastolic,
          oxygenLevel,
          temperature,
          recordedAt: recordedAt.toISOString()
        });
      }
      return history;
    };

    const patient1 = await Patient.create({
      user: patUser1._id,
      registrationNumber: 'CS-2026-1001',
      age: 45,
      gender: 'Male',
      bloodType: 'O+',
      allergies: ['Shellfish'],
      currentCondition: 'Hypertension Monitoring',
      assignedDoctor: doc1._id,
      vitalsHistory: generateVitals(138, 88, 82, 98, 98.4, 12)
    });

    const patient2 = await Patient.create({
      user: patUser2._id,
      registrationNumber: 'CS-2026-1002',
      age: 29,
      gender: 'Female',
      bloodType: 'A-',
      allergies: ['Penicillin', 'Peanuts'],
      currentCondition: 'Routine Pregnancy Checkups',
      assignedDoctor: doc3._id,
      vitalsHistory: generateVitals(118, 76, 72, 99, 98.6, 12)
    });

    const patient3 = await Patient.create({
      user: patUser3._id,
      registrationNumber: 'CS-2026-1003',
      age: 62,
      gender: 'Male',
      bloodType: 'B+',
      allergies: ['Sulfa drugs'],
      currentCondition: 'Post-Stroke Rehab & Diabetes',
      assignedDoctor: doc2._id,
      vitalsHistory: generateVitals(124, 80, 68, 96, 97.9, 12)
    });

    console.log('Seeding clinical records & bills...');
    // Seed Records (Prescriptions, LabReports, Invoices)
    // Patient 1
    await Record.create({
      patient: patient1._id,
      doctor: doc1._id,
      type: 'Prescription',
      title: 'Lisinopril 10mg Daily',
      details: {
        medications: [{ name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', duration: '90 days' }]
      },
      date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
    });

    await Record.create({
      patient: patient1._id,
      doctor: doc1._id,
      type: 'LabReport',
      title: 'Lipid Panel Results',
      details: {
        description: 'Cholesterol: 210 mg/dL (Slightly High), HDL: 45 mg/dL, LDL: 130 mg/dL, Triglycerides: 175 mg/dL. Recommended dietary changes.',
        attachmentUrl: ''
      },
      date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
    });

    await Record.create({
      patient: patient1._id,
      doctor: adminUser._id,
      type: 'Invoice',
      title: 'Outpatient Cardiac Checkup Invoice',
      details: {
        amount: 250.00,
        status: 'Paid'
      },
      date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
    });

    // Patient 2
    await Record.create({
      patient: patient2._id,
      doctor: doc3._id,
      type: 'Prescription',
      title: 'Prenatal Vitamins',
      details: {
        medications: [{ name: 'Prenatal Formula with DHA', dosage: '1 capsule', frequency: 'Daily in morning', duration: '180 days' }]
      },
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    });

    await Record.create({
      patient: patient2._id,
      doctor: adminUser._id,
      type: 'Invoice',
      title: 'Obstetrics Consultation & Ultrasound Fee',
      details: {
        amount: 450.00,
        status: 'Unpaid'
      },
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    });

    // Patient 3
    await Record.create({
      patient: patient3._id,
      doctor: doc2._id,
      type: 'Prescription',
      title: 'Metformin 500mg Twice Daily',
      details: {
        medications: [
          { name: 'Metformin', dosage: '500mg', frequency: 'Twice daily with meals', duration: '90 days' },
          { name: 'Clopidogrel', dosage: '75mg', frequency: 'Once daily', duration: '30 days' }
        ]
      },
      date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
    });

    await Record.create({
      patient: patient3._id,
      doctor: doc2._id,
      type: 'LabReport',
      title: 'HbA1c Blood Glucose Report',
      details: {
        description: 'HbA1c: 6.8% (Target met, stable diabetic control). Blood Urea Nitrogen (BUN): 14 mg/dL. Serum Creatinine: 0.9 mg/dL.',
        attachmentUrl: ''
      },
      date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
    });

    console.log('Seeding appointments...');
    // Seed Appointments
    const today = new Date();
    const formatDate = (daysOffset) => {
      const d = new Date(today);
      d.setDate(today.getDate() + daysOffset);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    };

    // Patient 1
    await Appointment.create({
      patient: patient1._id,
      doctor: doc1._id,
      date: formatDate(1), // Tomorrow
      time: '09:30',
      reason: 'Hypertension follow-up and prescription renewal',
      notes: 'Patient should bring home blood pressure logs.',
      status: 'Scheduled'
    });

    await Appointment.create({
      patient: patient1._id,
      doctor: doc1._id,
      date: formatDate(-10), // 10 days ago
      time: '14:00',
      reason: 'Initial consultation for chest palpitations',
      notes: 'ECG performed, normal sinus rhythm. Commenced Lisinopril.',
      status: 'Completed'
    });

    // Patient 2
    await Appointment.create({
      patient: patient2._id,
      doctor: doc3._id,
      date: formatDate(3), // 3 days from now
      time: '11:00',
      reason: 'Routine 2nd trimester ultrasound',
      notes: '',
      status: 'Scheduled'
    });

    // Patient 3
    await Appointment.create({
      patient: patient3._id,
      doctor: doc2._id,
      date: formatDate(2), // 2 days from now
      time: '15:30',
      reason: 'Neurology checkup following stroke physical therapy',
      notes: 'Assess fine motor skills and speech progression.',
      status: 'Scheduled'
    });

    await Appointment.create({
      patient: patient3._id,
      doctor: doc2._id,
      date: formatDate(-20), // 20 days ago
      time: '10:00',
      reason: 'Post-discharge follow-up',
      notes: 'Physical therapy referral made.',
      status: 'Completed'
    });

    console.log('CareSync mock database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
