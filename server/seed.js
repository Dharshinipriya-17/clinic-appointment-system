const db = require('./config/db');
const bcrypt = require('bcryptjs');

const seedDoctors = async () => {
    try {
        const password = await bcrypt.hash('password123', 10);

        const doctors = [
            { name: 'Dr. John Smith', email: 'john@example.com', specialization: 'Cardiologist', experience: 15, fees: 150, bio: 'Expert in heart diseases.' },
            { name: 'Dr. Sarah Johnson', email: 'sarah@example.com', specialization: 'Dermatologist', experience: 10, fees: 120, bio: 'Specialist in skin care.' },
            { name: 'Dr. Michael Brown', email: 'michael@example.com', specialization: 'Pediatrician', experience: 8, fees: 100, bio: 'Caring for children health.' },
            { name: 'Dr. Emily Davis', email: 'emily@example.com', specialization: 'Neurologist', experience: 12, fees: 200, bio: 'Brain and nervous system expert.' },
            { name: 'Dr. David Wilson', email: 'david@example.com', specialization: 'Orthopedic', experience: 20, fees: 180, bio: 'Bone and joint specialist.' },
            { name: 'Dr. Jessica Taylor', email: 'jessica@example.com', specialization: 'Gynecologist', experience: 11, fees: 130, bio: 'Women health specialist.' },
            { name: 'Dr. James Anderson', email: 'james@example.com', specialization: 'Psychiatrist', experience: 14, fees: 160, bio: 'Mental health professional.' },
            { name: 'Dr. Olivia Martinez', email: 'olivia@example.com', specialization: 'Ophthalmologist', experience: 9, fees: 110, bio: 'Eye care specialist.' },
            { name: 'Dr. Robert Thomas', email: 'robert@example.com', specialization: 'Dentist', experience: 7, fees: 90, bio: 'Dental care expert.' },
            { name: 'Dr. William Jackson', email: 'william@example.com', specialization: 'ENT Specialist', experience: 13, fees: 140, bio: 'Ear, Nose, and Throat specialist.' }
        ];

        console.log('Seeding doctors...');

        for (const doc of doctors) {
            // Check if user exists
            const [existing] = await db.query('SELECT * FROM users WHERE email = ?', [doc.email]);
            if (existing.length > 0) {
                console.log(`User ${doc.email} already exists`);
                continue;
            }

            // Insert User
            const [userResult] = await db.query(
                'INSERT INTO users (name, email, password, role, phone) VALUES (?, ?, ?, ?, ?)',
                [doc.name, doc.email, password, 'doctor', '1234567890']
            );

            const userId = userResult.insertId;

            // Insert Doctor
            await db.query(
                'INSERT INTO doctors (user_id, specialization, experience, fees, bio, is_approved) VALUES (?, ?, ?, ?, ?, ?)',
                [userId, doc.specialization, doc.experience, doc.fees, doc.bio, true]
            );

            console.log(`Added ${doc.name}`);
        }

        console.log('Seeding completed!');
        process.exit();
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
};

seedDoctors();
