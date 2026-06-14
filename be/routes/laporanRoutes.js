const express = require('express');
const router = express.Router();
const {
    getAllLaporan,
    getLaporanById,
    createLaporan,
    updateLaporan,
    updateLaporanStatus,
    addTanggapan,
    deleteLaporan,
    getLaporanStats
} = require('../controllers/laporanController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Debug middleware untuk route ini
router.use((req, res, next) => {
    if (req.method === 'POST' && req.path === '/') {
        console.log('\n🚀 ===== NEW LAPORAN REQUEST =====');
        console.log('Content-Type:', req.headers['content-type']);
        console.log('Content-Length:', req.headers['content-length']);
        console.log('Authorization:', req.headers['authorization'] ? 'Bearer [TOKEN]' : 'No token');
    }
    next();
});

// Routes yang memerlukan authentication
router.get('/', verifyToken, getAllLaporan);
router.get('/stats', verifyToken, getLaporanStats);
router.get('/:id', verifyToken, getLaporanById);

// Route untuk create laporan dengan upload
router.post('/', 
    verifyToken, 
    (req, res, next) => {
        console.log('📸 Before upload middleware');
        next();
    },
    upload.single('image'),
    (req, res, next) => {
        console.log('📸 After upload middleware');
        console.log('req.body fields:', Object.keys(req.body));
        console.log('req.file:', req.file ? {
            fieldname: req.file.fieldname,
            originalname: req.file.originalname,
            filename: req.file.filename,
            size: req.file.size
        } : 'NO FILE');
        next();
    },
    async (req, res, next) => {
        try {
            await createLaporan(req, res);
        } catch (error) {
            console.error('Error in createLaporan:', error);
            next(error);
        }
    }
);

// User only - edit laporan sendiri (hanya yang status pending)
router.put('/:id', verifyToken, updateLaporan);
// User only - hapus laporan sendiri (hanya yang status pending)
router.delete('/:id', verifyToken, deleteLaporan);

// Admin & Super Admin only
router.put('/:id/status', verifyToken, checkRole('admin', 'super_admin'), updateLaporanStatus);
router.post('/:id/tanggapan', verifyToken, checkRole('admin', 'super_admin'), addTanggapan);

module.exports = router;