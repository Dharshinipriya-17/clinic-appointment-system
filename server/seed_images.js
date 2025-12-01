const db = require('./config/db');
const fs = require('fs');
const path = require('path');
const axios = require('axios');

const downloadImage = async (url, filepath) => {
    const response = await axios({
        url,
        method: 'GET',
        responseType: 'stream'
    });
    return new Promise((resolve, reject) => {
        response.data.pipe(fs.createWriteStream(filepath))
            .on('error', reject)
            .once('close', resolve);
    });
};

const seedImages = async () => {
    try {
        // Ensure uploads directory exists
        const uploadDir = path.join(__dirname, 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir);
        }

        // Get all doctors
        const [doctors] = await db.query('SELECT id, user_id FROM doctors');

        console.log(`Found ${doctors.length} doctors. Downloading images...`);

        for (let i = 0; i < doctors.length; i++) {
            const doctor = doctors[i];
            // Use randomuser.me for placeholders (alternating men and women)
            const gender = i % 2 === 0 ? 'men' : 'women';
            const imageUrl = `https://randomuser.me/api/portraits/med/${gender}/${(i % 50) + 1}.jpg`;
            const filename = `doc-${doctor.id}.jpg`;
            const filepath = path.join(uploadDir, filename);

            // Download image
            await downloadImage(imageUrl, filepath);
            console.log(`Downloaded ${filename}`);

            // Update database
            // Note: We store relative path 'uploads/filename' as that's what the frontend expects
            // (The server serves /uploads statically)
            const dbPath = `uploads/${filename}`;
            await db.query('UPDATE doctors SET image = ? WHERE id = ?', [dbPath, doctor.id]);
        }

        console.log('Images seeded and database updated successfully!');
        process.exit();
    } catch (error) {
        console.error('Error seeding images:', error);
        process.exit(1);
    }
};

seedImages();
