const express = require('express');
const router = express.Router();

const {
    getAllUsers,
    getUserById,
    createAdmin,  // Ganti dari createUser menjadi createAdmin
    updateUser,
    deleteUser
} = require('../controllers/userController');

const { verifyToken, checkRole } = require('../middleware/authMiddleware');

// Semua route hanya untuk Super Admin
router.get('/', verifyToken, checkRole('super_admin'), getAllUsers);
router.get('/:id', verifyToken, checkRole('super_admin'), getUserById);
router.post('/', verifyToken, checkRole('super_admin'), createAdmin);  // Hanya bisa create admin
router.put('/:id', verifyToken, checkRole('super_admin'), updateUser);
router.delete('/:id', verifyToken, checkRole('super_admin'), deleteUser);

module.exports = router;