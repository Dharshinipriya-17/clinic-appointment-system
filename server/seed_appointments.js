const db = require('./config/db');
const bcrypt = require('bcryptjs');

const seedAppointments = async () => {
    try {
        // 1. Create a patient
        const password = await bcrypt.hash('password123', 10);
        const patientEmail = 'patient@example.com';

        let patientId;
        const [existingPatient] = await db.query('SELECT id FROM users WHERE email = ?', [patientEmail]);

        if (existingPatient.length > 0) {
            patientId = existingPatient[0].id;
            console.log('Patient already exists');
        } else {
            const [res] = await db.query(
                'INSERT INTO users (name, email, password, role, phone) VALUES (?, ?, ?, ?, ?)',
                ['Test Patient', patientEmail, password, 'patient', '555-0101']
            );
            patientId = res.insertId;
            console.log('Created Test Patient');
        }

        // 2. Get Doctor (John Smith)
        const [doctors] = await db.query('SELECT id FROM doctors LIMIT 1');
        if (doctors.length === 0) {
            console.log('No doctors found. Run seed.js first.');
            process.exit(1);
        }
        const doctorId = doctors[0].id;

        // 3. Create Appointment
        const [existingAppt] = await db.query(
            'SELECT * FROM appointments WHERE patient_id = ? AND doctor_id = ? AND appointment_date = ?',
            [patientId, doctorId, '2025-11-25']
        );

        if (existingAppt.length === 0) {
            await db.query(
                'INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, status) VALUES (?, ?, ?, ?, ?)',
                [patientId, doctorId, '2025-11-25', '10:00:00', 'pending']
            );
            console.log('Created appointment for Doctor ID ' + doctorId);
        } else {
            console.log('Appointment already exists');
        }

        console.log('Appointment seeding completed!');
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedAppointments();
