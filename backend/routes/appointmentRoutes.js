const express = require('express');
const router = express.Router();
const {
  getAppointments,
  createAppointment,
  updateAppointment
} = require('../controllers/appointmentController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getAppointments)
  .post(protect, createAppointment);

router.route('/:id')
  .put(protect, restrictTo('doctor', 'admin'), updateAppointment);

module.exports = router;
