const express = require('express');
const router = express.Router();
const {
    getAllDoctors,
    getDoctorById,
    updateProfile,
    getUnapprovedDoctors,
    approveDoctor,
    deleteDoctor
} = require('../controllers/doctorController');
const auth = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Public routes
router.get('/', getAllDoctors);
router.get('/:id', getDoctorById);

// Protected routes
router.put('/profile', auth, upload.single('image'), updateProfile);

// Admin routes (should add admin check middleware, but for now using auth and assuming frontend handles role check or we add check here)
// Adding a simple role check middleware inline or separate would be better.
const adminCheck = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied. Admin only.' });
    }
    next();
};

router.get('/admin/unapproved', auth, adminCheck, getUnapprovedDoctors);
router.put('/admin/approve/:id', auth, adminCheck, approveDoctor);
router.delete('/admin/delete/:id', auth, adminCheck, deleteDoctor);

module.exports = router;
