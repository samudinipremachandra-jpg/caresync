const mongoose = require('mongoose');
const createModelProxy = require('../utils/modelProxy');

const recordSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['Prescription', 'LabReport', 'Invoice'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  details: {
    // For Prescription: { medications: [{ name, dosage, frequency, duration }] }
    // For LabReport: { description, attachmentUrl }
    // For Invoice: { amount, status: 'Paid' | 'Unpaid' }
    type: mongoose.Schema.Types.Mixed,
    required: true
  }
}, {
  timestamps: true
});

const MongooseRecord = mongoose.model('Record', recordSchema);

module.exports = {
  Record: createModelProxy('Record', MongooseRecord)
};
