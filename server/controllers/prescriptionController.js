const db = require('../config/db');

// Add prescription
exports.addPrescription = async (req, res) => {
    const { appointment_id, diagnosis, medicines, notes } = req.body;

    try {
        await db.query(
            'INSERT INTO prescriptions (appointment_id, diagnosis, medicines, notes) VALUES (?, ?, ?, ?)',
            [appointment_id, diagnosis, medicines, notes]
        );
        res.status(201).json({ message: 'Prescription added successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get prescription by appointment ID
exports.getPrescriptionByAppointment = async (req, res) => {
    const { appointmentId } = req.params;

    try {
        const [prescription] = await db.query(
            'SELECT * FROM prescriptions WHERE appointment_id = ?',
            [appointmentId]
        );
        if (prescription.length === 0) {
            return res.status(404).json({ message: 'Prescription not found' });
        }
        res.json(prescription[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get all prescriptions for a patient
exports.getPatientPrescriptions = async (req, res) => {
    const patient_id = req.user.id;

    try {
        const [prescriptions] = await db.query(`
            SELECT p.*, a.appointment_date, d.specialization, u.name as doctor_name 
            FROM prescriptions p 
            JOIN appointments a ON p.appointment_id = a.id 
            JOIN doctors d ON a.doctor_id = d.id 
            JOIN users u ON d.user_id = u.id 
            WHERE a.patient_id = ?
            ORDER BY a.appointment_date DESC
        `, [patient_id]);
        res.json(prescriptions);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
