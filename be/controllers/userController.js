const db = require('../config/database');
const bcrypt = require('bcryptjs');

const getAllUsers = async (req, res) => {
    try {
        const [users] = await db.query('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC');
        res.json(users);
    } catch (error) {
        console.error('Get all users error:', error);
        res.status(500).json({ message: error.message });
    }
};

const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const [users] = await db.query('SELECT id, name, email, role, created_at FROM users WHERE id = ?', [id]);
        if (users.length === 0) return res.status(404).json({ message: 'User tidak ditemukan' });
        res.json(users[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CREATE ADMIN ONLY - Super Admin hanya bisa membuat admin, bukan user biasa
const createAdmin = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        
        // Validasi: hanya bisa membuat admin (bukan user atau super_admin)
        if (role !== 'admin') {
            return res.status(400).json({ message: 'Super Admin hanya bisa membuat akun dengan role Admin' });
        }
        
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Semua field harus diisi' });
        }
        
        if (password.length < 6) {
            return res.status(400).json({ message: 'Password minimal 6 karakter' });
        }
        
        // Cek email sudah terdaftar
        const [existing] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ message: 'Email sudah terdaftar' });
        }
        
        const hashedPassword = await bcrypt.hash(password, 10);
        const [result] = await db.query(
            'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
            [name, email, hashedPassword, 'admin']
        );
        
        res.status(201).json({ 
            success: true,
            message: 'Admin berhasil ditambahkan',
            user: { id: result.insertId, name, email, role: 'admin' } 
        });
    } catch (error) {
        console.error('Create admin error:', error);
        res.status(500).json({ message: error.message });
    }
};

// Update user (Super Admin bisa edit semua user)
const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, role } = req.body;
        
        // Cek apakah user yang akan diupdate adalah super_admin
        const [targetUser] = await db.query('SELECT role FROM users WHERE id = ?', [id]);
        if (targetUser.length > 0 && targetUser[0].role === 'super_admin') {
            return res.status(403).json({ message: 'Tidak dapat mengedit akun Super Admin' });
        }
        
        await db.query(
            'UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?',
            [name, email, role, id]
        );
        res.json({ success: true, message: 'User berhasil diupdate' });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({ message: error.message });
    }
};

// Delete user (Super Admin bisa hapus semua user kecuali dirinya sendiri)
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const currentUserId = req.user.id;
        
        // Tidak bisa menghapus diri sendiri
        if (parseInt(id) === currentUserId) {
            return res.status(400).json({ message: 'Tidak dapat menghapus akun sendiri' });
        }
        
        // Cek apakah user yang akan dihapus adalah super_admin
        const [targetUser] = await db.query('SELECT role FROM users WHERE id = ?', [id]);
        if (targetUser.length > 0 && targetUser[0].role === 'super_admin') {
            return res.status(403).json({ message: 'Tidak dapat menghapus akun Super Admin' });
        }
        
        await db.query('DELETE FROM users WHERE id = ?', [id]);
        res.json({ success: true, message: 'User berhasil dihapus' });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = { 
    getAllUsers, 
    getUserById, 
    createAdmin,  // Ganti dari createUser menjadi createAdmin
    updateUser, 
    deleteUser 
};