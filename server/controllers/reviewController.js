const db = require('../config/db');

// Add a review
exports.addReview = async (req, res) => {
    const { doctor_id, rating, comment } = req.body;
    const patient_id = req.user.id;

    try {
        // Check if patient has a completed appointment with this doctor
        // This is a good check to ensure only actual patients review, but for simplicity I might skip or implement it.
        // Let's implement it for quality.
        const [appointments] = await db.query(
            'SELECT * FROM appointments WHERE patient_id = ? AND doctor_id = ? AND status = "approved"',
            [patient_id, doctor_id]
        );

        if (appointments.length === 0) {
            return res.status(403).json({ message: 'You can only review doctors you have visited.' });
        }

        await db.query(
            'INSERT INTO reviews (patient_id, doctor_id, rating, comment) VALUES (?, ?, ?, ?)',
            [patient_id, doctor_id, rating, comment]
        );

        res.status(201).json({ message: 'Review added successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get reviews for a doctor
exports.getDoctorReviews = async (req, res) => {
    const { id } = req.params;

    try {
        const [reviews] = await db.query(`
            SELECT r.*, u.name as patient_name 
            FROM reviews r 
            JOIN users u ON r.patient_id = u.id 
            WHERE r.doctor_id = ?
            ORDER BY r.created_at DESC
        `, [id]);
        res.json(reviews);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
