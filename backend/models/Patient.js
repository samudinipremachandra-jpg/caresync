const mongoose = require('mongoose');
const createModelProxy = require('../utils/modelProxy');

const vitalRecordSchema = new mongoose.Schema({
  heartRate: Number,
  bloodPressureSystolic: Number,
  bloodPressureDiastolic: Number,
  oxygenLevel: Number,
  temperature: Number,
  recordedAt: {
    type: Date,
    default: Date.now
  }
});

const patientSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  registrationNumber: {
    type: String,
    default: ''
  },
  isAdmitted: {
    type: Boolean,
    default: false
  },
  age: {
    type: Number,
    required: true
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    required: true
  },
  bloodType: {
    type: String,
    default: 'O+'
  },
  allergies: {
    type: [String],
    default: []
  },
  currentCondition: {
    type: String,
    default: 'Healthy'
  },
  assignedDoctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  vitalsHistory: {
    type: [vitalRecordSchema],
    default: []
  }
}, {
  timestamps: true
});

const MongoosePatient = mongoose.model('Patient', patientSchema);

module.exports = {
  Patient: createModelProxy('Patient', MongoosePatient)
};
