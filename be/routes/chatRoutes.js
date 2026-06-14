const express = require('express');
const router = express.Router();

const {
    getOrCreateRoom,
    getRoomMessages,
    sendMessage,
    getUserRooms,
    getAllRooms,
    markAsRead,
    markAllAsRead,
    getUnreadCount
} = require('../controllers/chatController');

const { verifyToken, checkRole } = require('../middleware/authMiddleware');

// Semua route harus pake verifyToken
router.get('/rooms', verifyToken, getUserRooms);

router.get('/rooms/all', verifyToken, checkRole('super_admin'), getAllRooms);

router.get('/laporan/:laporan_id', verifyToken, getOrCreateRoom);

router.get('/room/:room_id', verifyToken, getRoomMessages);

router.get('/unread', verifyToken, getUnreadCount);

router.post('/message', verifyToken, sendMessage);

router.put('/read/:room_id', verifyToken, markAsRead);

router.put('/read-all', verifyToken, markAllAsRead);

module.exports = router;