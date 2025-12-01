const db = require('../config/db');

// Get all doctors (with optional search)
exports.getAllDoctors = async (req, res) => {
    try {
        const [doctors] = await db.query(`
            SELECT d.*, u.name, u.email, u.phone,
            (SELECT AVG(rating) FROM reviews WHERE doctor_id = d.id) as avg_rating,
            (SELECT COUNT(*) FROM reviews WHERE doctor_id = d.id) as review_count
            FROM doctors d 
            JOIN users u ON d.user_id = u.id 
            WHERE d.is_approved = 1
        `);
        res.json(doctors);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get doctor by ID
exports.getDoctorById = async (req, res) => {
    try {
        const [doctor] = await db.query(`
            SELECT d.*, u.name, u.email, u.phone 
            FROM doctors d 
            JOIN users u ON d.user_id = u.id 
            WHERE d.id = ?
        `, [req.params.id]);

        if (doctor.length === 0) {
            return res.status(404).json({ message: 'Doctor not found' });
        }

        res.json(doctor[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Update doctor profile (Doctor only)
exports.updateProfile = async (req, res) => {
    const { specialization, experience, fees, bio } = req.body;
    const userId = req.user.id;
    const image = req.file ? req.file.path.replace(/\\/g, '/') : null;

    try {
        let query = 'UPDATE doctors SET specialization = ?, experience = ?, fees = ?, bio = ?';
        let params = [specialization, experience, fees, bio];

        if (image) {
            query += ', image = ?';
            params.push(image);
        }

        query += ' WHERE user_id = ?';
        params.push(userId);

        await db.query(query, params);

        res.json({ message: 'Profile updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get unapproved doctors (Admin)
exports.getUnapprovedDoctors = async (req, res) => {
    try {
        const [doctors] = await db.query(`
            SELECT d.*, u.name, u.email, u.phone 
            FROM doctors d 
            JOIN users u ON d.user_id = u.id 
            WHERE d.is_approved = 0
        `);
        res.json(doctors);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Approve doctor (Admin)
exports.approveDoctor = async (req, res) => {
    try {
        await db.query('UPDATE doctors SET is_approved = 1 WHERE id = ?', [req.params.id]);
        res.json({ message: 'Doctor approved successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Delete doctor (Admin)
exports.deleteDoctor = async (req, res) => {
    try {
        // This will cascade delete from doctors table due to FK constraint if we delete user
        // But here we might just want to delete the doctor entry or the user?
        // Usually deleting the user is cleaner if they are just a doctor.
        // Let's find the user_id first.
        const [doctor] = await db.query('SELECT user_id FROM doctors WHERE id = ?', [req.params.id]);
        if (doctor.length > 0) {
            await db.query('DELETE FROM users WHERE id = ?', [doctor[0].user_id]);
            res.json({ message: 'Doctor deleted successfully' });
        } else {
            res.status(404).json({ message: 'Doctor not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
