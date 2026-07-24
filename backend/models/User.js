const mongoose = require('mongoose');
const createModelProxy = require('../utils/modelProxy');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['patient', 'doctor', 'admin'],
    required: true
  },
  specialty: {
    type: String, // E.g., 'Cardiology', 'Pediatrics' for doctors
    default: ''
  }
}, {
  timestamps: true
});

const MongooseUser = mongoose.model('User', userSchema);

module.exports = {
  User: createModelProxy('User', MongooseUser)
};
