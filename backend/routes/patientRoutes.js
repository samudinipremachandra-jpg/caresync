const express = require('express');
const router = express.Router();
const {
  getPatients,
  getPatientById,
  updatePatient,
  addPatientVitals,
  getPatientRecords,
  createPatientRecord,
  togglePatientAdmission
} = require('../controllers/patientController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, restrictTo('doctor', 'admin'), getPatients);

router.route('/:id')
  .get(protect, getPatientById)
  .put(protect, restrictTo('doctor', 'admin'), updatePatient);

router.route('/:id/vitals')
  .post(protect, addPatientVitals);

router.route('/:id/records')
  .get(protect, getPatientRecords)
  .post(protect, restrictTo('doctor', 'admin'), createPatientRecord);

router.route('/:id/admission')
  .post(protect, togglePatientAdmission);

module.exports = router;
