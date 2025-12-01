const express = require('express');
const router = express.Router();
const { addPrescription, getPrescriptionByAppointment, getPatientPrescriptions } = require('../controllers/prescriptionController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, addPrescription);
router.get('/appointment/:appointmentId', authMiddleware, getPrescriptionByAppointment);
router.get('/my-prescriptions', authMiddleware, getPatientPrescriptions);

module.exports = router;
