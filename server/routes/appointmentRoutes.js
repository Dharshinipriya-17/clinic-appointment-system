const express = require('express');
const router = express.Router();
const { 
    bookAppointment, 
    getPatientAppointments, 
    getDoctorAppointments, 
    updateAppointmentStatus 
} = require('../controllers/appointmentController');
const auth = require('../middleware/authMiddleware');

router.post('/book', auth, bookAppointment);
router.get('/my-appointments', auth, getPatientAppointments);
router.get('/doctor-appointments', auth, getDoctorAppointments);
router.put('/status/:id', auth, updateAppointmentStatus);

module.exports = router;
