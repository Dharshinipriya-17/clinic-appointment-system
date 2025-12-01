const db = require('../config/db');

// Book appointment
exports.bookAppointment = async (req, res) => {
    const { doctor_id, appointment_date, appointment_time } = req.body;
    const patient_id = req.user.id;

    try {
        await db.query(
            'INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time) VALUES (?, ?, ?, ?)',
            [patient_id, doctor_id, appointment_date, appointment_time]
        );
        res.status(201).json({ message: 'Appointment booked successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get appointments for patient
exports.getPatientAppointments = async (req, res) => {
    const patient_id = req.user.id;

    try {
        const [appointments] = await db.query(`
            SELECT a.*, u.name as doctor_name, d.specialization, d.fees,
            (SELECT status FROM payments WHERE appointment_id = a.id LIMIT 1) as payment_status
            FROM appointments a 
            JOIN doctors d ON a.doctor_id = d.id 
            JOIN users u ON d.user_id = u.id 
            WHERE a.patient_id = ?
            ORDER BY a.appointment_date DESC, a.appointment_time DESC
        `, [patient_id]);
        res.json(appointments);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get appointments for doctor
exports.getDoctorAppointments = async (req, res) => {
    const user_id = req.user.id;

    try {
        // First get doctor id from user_id
        const [doctor] = await db.query('SELECT id FROM doctors WHERE user_id = ?', [user_id]);
        if (doctor.length === 0) {
            return res.status(404).json({ message: 'Doctor profile not found' });
        }
        const doctor_id = doctor[0].id;

        const [appointments] = await db.query(`
            SELECT a.*, u.name as patient_name, u.phone 
            FROM appointments a 
            JOIN users u ON a.patient_id = u.id 
            WHERE a.doctor_id = ?
            ORDER BY a.appointment_date DESC, a.appointment_time DESC
        `, [doctor_id]);
        res.json(appointments);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Update appointment status
exports.updateAppointmentStatus = async (req, res) => {
    const { status } = req.body;
    const { id } = req.params;

    try {
        await db.query('UPDATE appointments SET status = ? WHERE id = ?', [status, id]);
        res.json({ message: 'Appointment status updated' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
