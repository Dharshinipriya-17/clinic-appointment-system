const db = require('../config/db');

exports.processPayment = async (req, res) => {
    const { appointment_id, amount, payment_method } = req.body;

    try {
        // Simulate payment processing
        const transaction_id = 'TXN' + Date.now();
        const status = 'completed'; // Simulate success

        await db.query(
            'INSERT INTO payments (appointment_id, amount, transaction_id, status) VALUES (?, ?, ?, ?)',
            [appointment_id, amount, transaction_id, status]
        );

        res.status(201).json({ message: 'Payment successful', transaction_id });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
