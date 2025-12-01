const db = require('../config/db');

exports.getStats = async (req, res) => {
    try {
        const [appointmentCount] = await db.query('SELECT COUNT(*) as count FROM appointments');
        const [doctorCount] = await db.query('SELECT COUNT(*) as count FROM doctors');
        const [patientCount] = await db.query('SELECT COUNT(*) as count FROM users WHERE role = "patient"');

        // Calculate revenue from approved appointments
        const [revenue] = await db.query(`
            SELECT SUM(d.fees) as total 
            FROM appointments a 
            JOIN doctors d ON a.doctor_id = d.id 
            WHERE a.status = 'approved'
        `);

        // Get appointments per day (last 7 days)
        const [dailyAppointments] = await db.query(`
            SELECT DATE_FORMAT(appointment_date, '%Y-%m-%d') as date, COUNT(*) as count 
            FROM appointments 
            GROUP BY DATE(appointment_date) 
            ORDER BY date ASC 
            LIMIT 7
        `);

        // Get appointment status distribution
        const [statusDistribution] = await db.query(`
            SELECT status, COUNT(*) as count 
            FROM appointments 
            GROUP BY status
        `);

        // Get top 5 doctors by appointment count
        const [topDoctors] = await db.query(`
            SELECT u.name, COUNT(a.id) as count
            FROM appointments a
            JOIN doctors d ON a.doctor_id = d.id
            JOIN users u ON d.user_id = u.id
            GROUP BY d.id
            ORDER BY count DESC
            LIMIT 5
        `);

        res.json({
            totalAppointments: appointmentCount[0].count,
            totalDoctors: doctorCount[0].count,
            totalPatients: patientCount[0].count,
            totalRevenue: revenue[0].total || 0,
            dailyAppointments,
            statusDistribution,
            topDoctors
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
