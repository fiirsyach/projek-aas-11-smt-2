const db = require('../config/database');

// Get or create chat room for a laporan
const getOrCreateRoom = async (req, res) => {
    try {
        const { laporan_id } = req.params;
        const user_id = req.user.id;
        
        console.log('=== GET OR CREATE ROOM ===');
        console.log('laporan_id:', laporan_id);
        
        // Cek apakah laporan ada
        const [laporan] = await db.query('SELECT * FROM laporan WHERE id = ?', [laporan_id]);
        if (laporan.length === 0) {
            return res.status(404).json({ message: 'Laporan tidak ditemukan' });
        }
        
        // Cek apakah sudah ada room
        let [room] = await db.query(`SELECT * FROM chat_rooms WHERE laporan_id = ?`, [laporan_id]);
        
        if (room.length === 0) {
            // PILIH ADMIN SECARA RANDOM
            const [admins] = await db.query(`
                SELECT id, name FROM users 
                WHERE role = 'admin'
                ORDER BY RAND() 
                LIMIT 1
            `);
            
            let admin_id = null;
            let admin_name = null;
            
            if (admins.length > 0) {
                admin_id = admins[0].id;
                admin_name = admins[0].name;
                console.log('✅ Random admin selected:', admin_id, admin_name);
            } else {
                console.log('⚠️ WARNING: Tidak ada admin yang tersedia!');
                // Tetap buat room dengan admin_id NULL, nanti bisa diassign
            }
            
            const [result] = await db.query(
                'INSERT INTO chat_rooms (laporan_id, user_id, admin_id) VALUES (?, ?, ?)',
                [laporan_id, laporan[0].user_id, admin_id]
            );
            room = [{ 
                id: result.insertId, 
                laporan_id, 
                user_id: laporan[0].user_id, 
                admin_id: admin_id,
                admin_name: admin_name
            }];
            console.log('✅ Room baru dibuat dengan admin:', admin_name || 'Belum ada admin');
        } else {
            console.log('📌 Room sudah ada:', room[0].id);
            // Ambil nama admin
            if (room[0].admin_id) {
                const [admin] = await db.query('SELECT name FROM users WHERE id = ?', [room[0].admin_id]);
                room[0].admin_name = admin[0]?.name;
            }
        }
        
        // Ambil semua messages
        const [messages] = await db.query(`
            SELECT m.*, 
                   u.name as sender_name, 
                   u.role as sender_role
            FROM messages m
            JOIN users u ON m.sender_id = u.id
            WHERE m.room_id = ?
            ORDER BY m.created_at ASC
        `, [room[0].id]);
        
        res.json({ 
            room: room[0], 
            messages: messages,
            laporan: laporan[0] 
        });
        
    } catch (error) {
        console.error('❌ Get room error:', error);
        res.status(500).json({ message: error.message });
    }
};

// Get room messages
const getRoomMessages = async (req, res) => {
    try {
        const { room_id } = req.params;
        const user_id = req.user.id;
        const user_role = req.user.role;

        const [room] = await db.query('SELECT * FROM chat_rooms WHERE id = ?', [room_id]);

        if (room.length === 0) {
            return res.status(404).json({ message: 'Room tidak ditemukan' });
        }
        
        // Ambil nama admin
        if (room[0].admin_id) {
            const [admin] = await db.query('SELECT name FROM users WHERE id = ?', [room[0].admin_id]);
            room[0].admin_name = admin[0]?.name;
        }
        
        const isUser = room[0].user_id === user_id;
        const isAssignedAdmin = room[0].admin_id === user_id;
        const isSuperAdmin = user_role === 'super_admin';
        
        if (!isUser && !isAssignedAdmin && !isSuperAdmin) {
            return res.status(403).json({ message: 'Anda tidak memiliki akses ke chat ini' });
        }

        const [messages] = await db.query(`
            SELECT m.*,
                   u.name as sender_name,
                   u.role as sender_role
            FROM messages m
            JOIN users u ON m.sender_id = u.id
            WHERE m.room_id = ?
            ORDER BY m.created_at ASC
        `, [room_id]);

        res.json({
            room: room[0],
            messages
        });

    } catch (error) {
        console.error('❌ Get room messages error:', error);
        res.status(500).json({ message: error.message });
    }
};

// Send message
const sendMessage = async (req, res) => {
    try {
        const { room_id, message } = req.body;
        const sender_id = req.user.id;
        const sender_role = req.user.role;
        
        console.log('📤 Send message:', { room_id, message, sender_id, sender_role });
        
        if (!message || message.trim() === '') {
            return res.status(400).json({ message: 'Pesan tidak boleh kosong' });
        }
        
        const [room] = await db.query('SELECT * FROM chat_rooms WHERE id = ?', [room_id]);
        if (room.length === 0) {
            return res.status(404).json({ message: 'Room tidak ditemukan' });
        }
        
        let finalReceiverId;
        if (sender_role === 'user') {
            // User kirim ke admin yang ditugaskan
            finalReceiverId = room[0].admin_id;
            if (!finalReceiverId) {
                // Jika belum ada admin, cari admin random
                const [admins] = await db.query(`
                    SELECT id FROM users 
                    WHERE role = 'admin'
                    ORDER BY RAND() 
                    LIMIT 1
                `);
                if (admins.length > 0) {
                    finalReceiverId = admins[0].id;
                    // Update room dengan admin_id
                    await db.query('UPDATE chat_rooms SET admin_id = ? WHERE id = ?', [finalReceiverId, room_id]);
                    console.log('🔄 Admin assigned to room:', finalReceiverId);
                } else {
                    return res.status(400).json({ message: 'Belum ada admin yang tersedia' });
                }
            }
        } else if (sender_role === 'admin') {
            // Admin kirim ke user
            finalReceiverId = room[0].user_id;
        } else {
            return res.status(403).json({ message: 'Super Admin hanya bisa memantau chat' });
        }
        
        console.log('🎯 Receiver ID:', finalReceiverId);
        
        const [result] = await db.query(
            'INSERT INTO messages (room_id, sender_id, receiver_id, message) VALUES (?, ?, ?, ?)',
            [room_id, sender_id, finalReceiverId, message]
        );
        
        await db.query('UPDATE chat_rooms SET updated_at = NOW() WHERE id = ?', [room_id]);
        
        const [sender] = await db.query('SELECT name, role FROM users WHERE id = ?', [sender_id]);
        
        res.status(201).json({
            id: result.insertId,
            room_id,
            sender_id,
            sender_name: sender[0].name,
            sender_role: sender[0].role,
            message,
            created_at: new Date()
        });
        
    } catch (error) {
        console.error('❌ Send message error:', error);
        res.status(500).json({ message: error.message });
    }
};

// Get rooms for user
const getUserRooms = async (req, res) => {
    try {
        const user_id = req.user.id;
        const user_role = req.user.role;
        
        let query = `
            SELECT cr.*, 
                   l.title as laporan_title,
                   l.status as laporan_status,
                   u.name as user_name,
                   a.name as admin_name,
                   (SELECT COUNT(*) FROM messages WHERE room_id = cr.id AND is_read = FALSE AND receiver_id = ?) as unread_count,
                   (SELECT message FROM messages WHERE room_id = cr.id ORDER BY created_at DESC LIMIT 1) as last_message,
                   (SELECT created_at FROM messages WHERE room_id = cr.id ORDER BY created_at DESC LIMIT 1) as last_message_time
            FROM chat_rooms cr
            JOIN laporan l ON cr.laporan_id = l.id
            JOIN users u ON cr.user_id = u.id
            LEFT JOIN users a ON cr.admin_id = a.id
            WHERE 1=1
        `;
        
        let rooms;
        if (user_role === 'user') {
            query += ' AND cr.user_id = ?';
            [rooms] = await db.query(query, [user_id, user_id]);
        } else if (user_role === 'admin') {
            query += ' AND cr.admin_id = ?';
            [rooms] = await db.query(query, [user_id, user_id]);
        } else {
            [rooms] = await db.query(query, [user_id]);
        }
        
        res.json(rooms);
        
    } catch (error) {
        console.error('❌ Get rooms error:', error);
        res.status(500).json({ message: error.message });
    }
};

// Get all rooms for super admin
const getAllRooms = async (req, res) => {
    try {
        if (req.user.role !== 'super_admin') {
            return res.status(403).json({ message: 'Akses ditolak' });
        }
        
        const [rooms] = await db.query(`
            SELECT cr.*, 
                   l.title as laporan_title,
                   l.status as laporan_status,
                   u.name as user_name,
                   a.name as admin_name,
                   (SELECT COUNT(*) FROM messages WHERE room_id = cr.id AND is_read = FALSE AND receiver_id = ?) as unread_count,
                   (SELECT message FROM messages WHERE room_id = cr.id ORDER BY created_at DESC LIMIT 1) as last_message,
                   (SELECT created_at FROM messages WHERE room_id = cr.id ORDER BY created_at DESC LIMIT 1) as last_message_time
            FROM chat_rooms cr
            JOIN laporan l ON cr.laporan_id = l.id
            JOIN users u ON cr.user_id = u.id
            LEFT JOIN users a ON cr.admin_id = a.id
            ORDER BY cr.updated_at DESC
        `, [req.user.id]);
        
        res.json(rooms);
    } catch (error) {
        console.error('❌ Get all rooms error:', error);
        res.status(500).json({ message: error.message });
    }
};

// Mark messages as read
const markAsRead = async (req, res) => {
    try {
        const { room_id } = req.params;
        const user_id = req.user.id;
        await db.query(
            'UPDATE messages SET is_read = TRUE WHERE room_id = ? AND receiver_id = ?',
            [room_id, user_id]
        );
        res.json({ message: 'Messages marked as read' });
    } catch (error) {
        console.error('❌ Mark read error:', error);
        res.status(500).json({ message: error.message });
    }
};

// Mark all messages as read
const markAllAsRead = async (req, res) => {
    try {
        const user_id = req.user.id;
        await db.query(
            'UPDATE messages SET is_read = TRUE WHERE receiver_id = ? AND is_read = FALSE',
            [user_id]
        );
        res.json({ message: 'Semua pesan ditandai sudah dibaca' });
    } catch (error) {
        console.error('❌ Mark all as read error:', error);
        res.status(500).json({ message: error.message });
    }
};

// Get unread count
const getUnreadCount = async (req, res) => {
    try {
        const user_id = req.user.id;
        const user_role = req.user.role;
        
        if (user_role === 'super_admin') {
            return res.json({ unreadCount: 0 });
        }
        
        const [result] = await db.query(
            'SELECT COUNT(*) as count FROM messages WHERE receiver_id = ? AND is_read = FALSE',
            [user_id]
        );
        res.json({ unreadCount: result[0].count });
    } catch (error) {
        console.error('❌ Get unread count error:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getOrCreateRoom,
    getRoomMessages,
    sendMessage,
    getUserRooms,
    getAllRooms,
    markAsRead,
    markAllAsRead,
    getUnreadCount
};