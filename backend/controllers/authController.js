const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { User } = require('../models/User');
const { Patient } = require('../models/Patient');

// Generate JWT
const generateToken = (id) => {
  return jwt.sign(
    { id }, 
    process.env.JWT_SECRET || 'caresync_jwt_secret_key_2026_premium_saas', 
    { expiresIn: '30d' }
  );
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const { name, email, password, role, age, gender, bloodType, allergies, specialty } = req.body;

  try {
    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || 'patient',
      specialty: role === 'doctor' ? specialty : ''
    });

    let patientProfile = null;

    // If role is patient, create Patient profile
    if (user.role === 'patient') {
      const registrationNumber = 'CS-2026-' + Math.floor(1000 + Math.random() * 9000);
      patientProfile = await Patient.create({
        user: user._id,
        registrationNumber,
        age: age || 30,
        gender: gender || 'Other',
        bloodType: bloodType || 'O+',
        allergies: allergies || [],
        vitalsHistory: [
          // Initial mock vital entry
          {
            heartRate: 75,
            bloodPressureSystolic: 120,
            bloodPressureDiastolic: 80,
            oxygenLevel: 98,
            temperature: 98.6,
            recordedAt: new Date().toISOString()
          }
        ]
      });
    }

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        specialty: user.specialty,
        patientId: patientProfile ? patientProfile._id : null,
        registrationNumber: patientProfile ? patientProfile.registrationNumber : null,
        isAdmitted: patientProfile ? patientProfile.isAdmitted : false,
        token: generateToken(user._id)
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    
    if (user && (await bcrypt.compare(password, user.password))) {
      let patientId = null;
      let registrationNumber = null;
      let isAdmitted = false;
      if (user.role === 'patient') {
        const patient = await Patient.findOne({ user: user._id });
        if (patient) {
          patientId = patient._id;
          registrationNumber = patient.registrationNumber;
          isAdmitted = patient.isAdmitted;
        }
      }

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        specialty: user.specialty,
        patientId: patientId,
        registrationNumber,
        isAdmitted,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      let patientId = null;
      let registrationNumber = null;
      let isAdmitted = false;
      if (user.role === 'patient') {
        const patient = await Patient.findOne({ user: user._id });
        if (patient) {
          patientId = patient._id;
          registrationNumber = patient.registrationNumber;
          isAdmitted = patient.isAdmitted;
        }
      }

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        specialty: user.specialty,
        patientId,
        registrationNumber,
        isAdmitted
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile
};
