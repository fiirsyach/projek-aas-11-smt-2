'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/authContext';
import api from '@/lib/axios';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title, PointElement, LineElement, Filler } from 'chart.js';
import { Pie, Bar, Line } from 'react-chartjs-2';
import ChatPage from '@/app/chat/page';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title, PointElement, LineElement, Filler);

export default function SuperAdminDashboard() {
  const { user, logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [laporanList, setLaporanList] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [showUserModal, setShowUserModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [categoryForm, setCategoryForm] = useState({ name: '', description: '' });
  const [config, setConfig] = useState({ instansi_name: 'Pemerintah Kota', logo_url: '', footer_text: '' });
  const [unreadChatCount, setUnreadChatCount] = useState(0);

  useEffect(() => {
    fetchAllData();
    fetchUnreadChatCount();
    const interval = setInterval(fetchUnreadChatCount, 5000);
    return () => clearInterval(interval);
  }, []);


  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [usersRes, laporanRes, categoriesRes, configRes] = await Promise.all([
        api.get('/users'),
        api.get('/laporan'),
        api.get('/categories'),
        api.get('/config')
      ]);
      setUsers(usersRes.data);
      setLaporanList(laporanRes.data);
      setCategories(categoriesRes.data);
      setConfig(configRes.data);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveUser = async () => {
    if (!userForm.name || !userForm.email) { toast.error('Nama dan email harus diisi'); return; }
    try {
      if (editingUser) {
        await api.put(`/users/${editingUser.id}`, { name: userForm.name, email: userForm.email, role: userForm.role });
        toast.success('User berhasil diupdate');
      } else {
        if (!userForm.password) { toast.error('Password harus diisi'); return; }
        await api.post('/users', userForm);
        toast.success('User berhasil ditambahkan');
      }
      setShowUserModal(false); setEditingUser(null); setUserForm({ name: '', email: '', password: '', role: 'user' });
      fetchAllData();
    } catch (error) { toast.error('Gagal menyimpan user'); }
  };

  const handleDeleteUser = async (id, name) => {
    if (confirm(`Hapus user "${name}"?`)) {
      try { await api.delete(`/users/${id}`); toast.success('User berhasil dihapus'); fetchAllData(); } 
      catch (error) { toast.error('Gagal menghapus user'); }
    }
  };

  const handleSaveCategory = async () => {
    if (!categoryForm.name) { toast.error('Nama kategori harus diisi'); return; }
    try {
      if (editingCategory) {
        await api.put(`/categories/${editingCategory.id}`, categoryForm);
        toast.success('Kategori berhasil diupdate');
      } else {
        await api.post('/categories', categoryForm);
        toast.success('Kategori berhasil ditambahkan');
      }
      setShowCategoryModal(false); setEditingCategory(null); setCategoryForm({ name: '', description: '' });
      fetchAllData();
    } catch (error) { toast.error('Gagal menyimpan kategori'); }
  };

  const handleDeleteCategory = async (id) => {
    if (confirm('Hapus kategori ini?')) {
      try { await api.delete(`/categories/${id}`); toast.success('Kategori berhasil dihapus'); fetchAllData(); } 
      catch (error) { toast.error('Gagal menghapus kategori'); }
    }
  };

  const handleSaveConfig = async () => {
    try { await api.put('/config', config); toast.success('Konfigurasi berhasil disimpan'); setShowConfigModal(false); fetchAllData(); } 
    catch (error) { toast.error('Gagal menyimpan konfigurasi'); }
  };

  const handleUpdateStatus = async (id, status) => {
    try { await api.put(`/laporan/${id}/status`, { status }); toast.success(`Status diubah menjadi ${status}`); fetchAllData(); } 
    catch (error) { toast.error('Gagal mengubah status'); }
  };

  const handleDeleteLaporan = async (id) => {
    if (confirm('Hapus laporan ini?')) {
      try { await api.delete(`/laporan/${id}`); toast.success('Laporan berhasil dihapus'); fetchAllData(); } 
      catch (error) { toast.error('Gagal menghapus laporan'); }
    }
  };

  const stats = {
    totalUsers: users.length,
    totalLaporan: laporanList.length,
    adminCount: users.filter(u => u.role === 'admin' || u.role === 'super_admin').length,
    userCount: users.filter(u => u.role === 'user').length,
    pending: laporanList.filter(l => l.status === 'pending').length,
    diproses: laporanList.filter(l => l.status === 'diproses').length,
    selesai: laporanList.filter(l => l.status === 'selesai' || l.status === 'approved').length,
    ditolak: laporanList.filter(l => l.status === 'ditolak' || l.status === 'rejected').length,
  };

  const fetchUnreadChatCount = async () => {
    try {
      const response = await api.get('/chat/unread');
      setUnreadChatCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'users', label: 'Kelola User', icon: '👥' },
    { id: 'categories', label: 'Kelola Kategori', icon: '📁' },
    { id: 'laporan', label: 'Semua Laporan', icon: '📋' },
    { id: 'chat', label: 'Pesan', icon: '💬', badge: unreadChatCount },
    { id: 'config', label: 'Pengaturan', icon: '⚙️' },
  ];

  // Pie Chart User Distribution
  const userPieData = {
    labels: ['Admin', 'User'],
    datasets: [{ label: 'Distribusi User', data: [stats.adminCount, stats.userCount], backgroundColor: ['#ef4444', '#3b82f6'], borderWidth: 2 }],
  };

  // Pie Chart Status Laporan
  const laporanPieData = {
    labels: ['Pending', 'Diproses', 'Selesai', 'Ditolak'],
    datasets: [{ label: 'Status Laporan', data: [stats.pending, stats.diproses, stats.selesai, stats.ditolak], backgroundColor: ['#f59e0b', '#3b82f6', '#10b981', '#ef4444'], borderWidth: 2 }],
  };

  // Bar Chart per Kategori
  const getCategoryData = () => {
    const categoryMap = new Map();
    laporanList.forEach(laporan => { const cat = laporan.category_name || 'Tidak Berkategori'; categoryMap.set(cat, (categoryMap.get(cat) || 0) + 1); });
    return { labels: Array.from(categoryMap.keys()), datasets: [{ label: 'Jumlah Laporan', data: Array.from(categoryMap.values()), backgroundColor: '#f97316', borderRadius: 8 }] };
  };

  // Line Chart Tren Bulanan
  const getMonthlyTrendData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const monthlyCount = new Array(12).fill(0);
    laporanList.forEach(laporan => { const month = new Date(laporan.created_at).getMonth(); monthlyCount[month]++; });
    return { labels: months, datasets: [{ label: 'Laporan Masuk', data: monthlyCount, borderColor: '#f97316', backgroundColor: 'rgba(249, 115, 22, 0.1)', fill: true, tension: 0.4 }] };
  };


  const pieOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } };
  const barOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' } } };
  const lineOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' } } };

  if (loading) {
    return <div className="flex justify-center items-center min-h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div></div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      <div className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-gradient-to-b from-red-600 to-red-800 shadow-lg transition-all duration-300 flex flex-col fixed h-full z-20`}>
        <div className="p-4 border-b border-red-500"><div className="flex items-center space-x-2"><span className="text-2xl">📢</span>{sidebarOpen && <span className="font-bold text-lg text-white">SpeakUp</span>}</div>{sidebarOpen && <div className="text-sm text-red-200 mt-1">Super Admin</div>}</div>
        <nav className="flex-1 p-2">{menuItems.map((item) => (<button key={item.id} onClick={() => setActiveMenu(item.id)} className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg mb-1 transition ${activeMenu === item.id ? 'bg-white text-red-600' : 'text-white hover:bg-red-700'}`}><span>{item.icon}</span>{sidebarOpen && <span>{item.label}</span>}</button>))}</nav>
        <div className="p-4 border-t border-red-500"><div className="flex items-center space-x-3"><div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-red-600 text-sm font-bold">SA</div>{sidebarOpen && (<div className="flex-1"><div className="text-sm font-medium text-white truncate">{user?.name || 'Super Admin'}</div><div className="text-xs text-red-200 truncate">{user?.email || 'super@admin.com'}</div></div>)}</div>{sidebarOpen && (<button onClick={logout} className="mt-3 w-full text-left text-sm text-red-200 hover:text-white flex items-center gap-2"><span>🚪</span> Logout</button>)}</div>
      </div>

      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        <div className="bg-white shadow-sm p-4 flex justify-between items-center sticky top-0 z-10"><button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-600 text-xl">☰</button><div className="flex items-center space-x-4"><span className="text-gray-600 text-sm hidden md:inline">Super Admin</span><div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center text-white">SA</div></div></div>

        <div className="p-6">
          {activeMenu === 'dashboard' && (
            <>
              <h1 className="text-2xl font-bold mb-6">Dashboard Super Admin</h1>
              <div className="grid md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-lg shadow p-4"><div className="text-gray-500 text-sm">Total Admin</div><div className="text-3xl font-bold">{stats.adminCount}</div></div>
                <div className="bg-white rounded-lg shadow p-4"><div className="text-gray-500 text-sm">Total User</div><div className="text-3xl font-bold">{stats.userCount}</div></div>
                <div className="bg-white rounded-lg shadow p-4"><div className="text-gray-500 text-sm">Total Laporan</div><div className="text-3xl font-bold">{stats.totalLaporan}</div></div>
                <div className="bg-white rounded-lg shadow p-4"><div className="text-gray-500 text-sm">Selesai</div><div className="text-3xl font-bold text-green-600">{stats.selesai}</div></div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white rounded-lg shadow p-4"><h3 className="font-semibold text-center mb-2">Distribusi User</h3><div className="h-64"><Pie data={userPieData} options={pieOptions} /></div></div>
                <div className="bg-white rounded-lg shadow p-4"><h3 className="font-semibold text-center mb-2">Status Laporan</h3><div className="h-64"><Pie data={laporanPieData} options={pieOptions} /></div></div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white rounded-lg shadow p-4"><h3 className="font-semibold text-center mb-2">Laporan per Kategori</h3><div className="h-64"><Bar data={getCategoryData()} options={barOptions} /></div></div>
                <div className="bg-white rounded-lg shadow p-4"><h3 className="font-semibold text-center mb-2">Tren Laporan per Bulan</h3><div className="h-64"><Line data={getMonthlyTrendData()} options={lineOptions} /></div></div>
              </div>

              <div className="bg-white rounded-lg shadow p-6"><h3 className="font-semibold text-lg mb-4">Ringkasan Laporan</h3><div className="grid grid-cols-4 gap-4"><div className="text-center p-3 bg-yellow-50 rounded"><div className="text-2xl font-bold text-yellow-600">{stats.pending}</div><div className="text-sm">Pending</div></div><div className="text-center p-3 bg-blue-50 rounded"><div className="text-2xl font-bold text-blue-600">{stats.diproses}</div><div className="text-sm">Diproses</div></div><div className="text-center p-3 bg-green-50 rounded"><div className="text-2xl font-bold text-green-600">{stats.selesai}</div><div className="text-sm">Selesai</div></div><div className="text-center p-3 bg-red-50 rounded"><div className="text-2xl font-bold text-red-600">{stats.ditolak}</div><div className="text-sm">Ditolak</div></div></div></div>
            </>
          )}

          {activeMenu === 'users' && (
            <div><div className="flex justify-between items-center mb-6"><h1 className="text-2xl font-bold">Kelola User</h1>
            <button onClick={() => { setEditingUser(null); setUserForm({ name: '', email: '', password: '', role: 'admin' }); setShowUserModal(true); }} className="bg-blue-600 text-white px-4 py-2 rounded-lg">
              + Tambah Admin
            </button>
            </div>
            <div className="bg-white rounded-lg shadow overflow-hidden"><table className="w-full"><thead className="bg-gray-50"><tr><th className="px-4 py-3">Nama</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Terdaftar</th><th className="px-4 py-3">Aksi</th></tr></thead><tbody className="divide-y">{users.map((u) => (<tr key={u.id}><td className="px-4 py-3">{u.name}</td><td className="px-4 py-3">{u.email}</td><td className="px-4 py-3 capitalize">{u.role === 'super_admin' ? 'Super Admin' : u.role}</td><td className="px-4 py-3 text-sm">{new Date(u.created_at).toLocaleDateString('id-ID')}</td><td className="px-4 py-3"><button onClick={() => { setEditingUser(u); setUserForm({ name: u.name, email: u.email, password: '', role: u.role }); setShowUserModal(true); }} className="text-blue-600 mr-3">Edit</button>{u.id !== user?.id && <button onClick={() => handleDeleteUser(u.id, u.name)} className="text-red-600">Hapus</button>}</td></tr>))}</tbody></table></div></div>
          )}

          {activeMenu === 'categories' && (
            <div><div className="flex justify-between items-center mb-6"><h1 className="text-2xl font-bold">Kelola Kategori</h1><button onClick={() => { setEditingCategory(null); setCategoryForm({ name: '', description: '' }); setShowCategoryModal(true); }} className="bg-blue-600 text-white px-4 py-2 rounded-lg">+ Tambah Kategori</button></div>
            <div className="bg-white rounded-lg shadow overflow-hidden"><div className="divide-y">{categories.map((cat) => (<div key={cat.id} className="p-4 flex justify-between items-center hover:bg-gray-50"><div><h3 className="font-semibold">{cat.name}</h3><p className="text-sm text-gray-500">{cat.description}</p></div><div className="flex gap-2"><button onClick={() => { setEditingCategory(cat); setCategoryForm({ name: cat.name, description: cat.description || '' }); setShowCategoryModal(true); }} className="text-blue-600">Edit</button><button onClick={() => handleDeleteCategory(cat.id)} className="text-red-600">Hapus</button></div></div>))}</div></div></div>
          )}

          {activeMenu === 'chat' && (
            <div className="bg-white rounded-lg shadow" style={{ height: 'calc(100vh - 120px)' }}>
              <ChatPage />
            </div>
          )}

          {activeMenu === 'laporan' && (
            <div><h1 className="text-2xl font-bold mb-6">Semua Laporan</h1><div className="bg-white rounded-lg shadow overflow-hidden"><table className="w-full"><thead className="bg-gray-50"><tr><th className="px-4 py-3">ID</th><th className="px-4 py-3">Pelapor</th><th className="px-4 py-3">Judul</th><th className="px-4 py-3">Kategori</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Aksi</th></tr></thead><tbody className="divide-y">{laporanList.map((laporan) => (<tr key={laporan.id}><td className="px-4 py-3">#{laporan.id}</td><td className="px-4 py-3">{laporan.user_name}</td><td className="px-4 py-3"><Link href={`/laporan/${laporan.id}`} className="text-blue-600 hover:underline">{laporan.title}</Link></td><td className="px-4 py-3">{laporan.category_name || '-'}</td><td className="px-4 py-3"><select value={laporan.status} onChange={(e) => handleUpdateStatus(laporan.id, e.target.value)} className="border rounded px-2 py-1"><option value="pending">Pending</option><option value="diproses">Diproses</option><option value="selesai">Selesai</option><option value="ditolak">Ditolak</option></select></td><td className="px-4 py-3"><button onClick={() => handleDeleteLaporan(laporan.id)} className="text-red-600">Hapus</button></td></tr>))}</tbody></table></div></div>
          )}

          {activeMenu === 'config' && (
            <div className="bg-white rounded-lg shadow p-6 max-w-lg"><h1 className="text-2xl font-bold mb-6">Pengaturan Sistem</h1><div className="space-y-4"><div><label className="block text-sm font-medium mb-1">Nama Instansi</label><input type="text" className="w-full px-3 py-2 border rounded-lg" value={config.instansi_name} onChange={(e) => setConfig({ ...config, instansi_name: e.target.value })} /></div><div><label className="block text-sm font-medium mb-1">URL Logo</label><input type="text" className="w-full px-3 py-2 border rounded-lg" value={config.logo_url} onChange={(e) => setConfig({ ...config, logo_url: e.target.value })} /></div><div><label className="block text-sm font-medium mb-1">Footer Text</label><input type="text" className="w-full px-3 py-2 border rounded-lg" value={config.footer_text} onChange={(e) => setConfig({ ...config, footer_text: e.target.value })} /></div><button onClick={() => setShowConfigModal(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg">Simpan Konfigurasi</button></div></div>
          )}
        </div>
      </div>

      {showUserModal && (<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"><div className="bg-white rounded-lg p-6 w-96"><h2 className="text-xl font-bold mb-4">{editingUser ? 'Edit User' : 'Tambah User'}</h2><div className="space-y-4"><input type="text" placeholder="Nama" className="w-full px-3 py-2 border rounded-lg" value={userForm.name} onChange={(e) => setUserForm({ ...userForm, name: e.target.value })} /><input type="email" placeholder="Email" className="w-full px-3 py-2 border rounded-lg" value={userForm.email} onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} /><input type="password" placeholder={editingUser ? 'Password (kosongkan jika tidak diubah)' : 'Password'} className="w-full px-3 py-2 border rounded-lg" value={userForm.password} onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} />
      <select 
        className="w-full px-3 py-2 border rounded-lg" 
        value={userForm.role} 
        onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
        disabled={editingUser} // Jika edit, role tidak bisa diubah
      >
        <option value="admin">Admin</option>
        {/* Tidak ada option user atau super_admin */}
      </select>
      <div className="flex gap-3"><button onClick={handleSaveUser} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex-1">Simpan</button><button onClick={() => { setShowUserModal(false); setEditingUser(null); }} className="bg-gray-500 text-white px-4 py-2 rounded-lg">Batal</button></div></div></div></div>)}

      {showCategoryModal && (<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"><div className="bg-white rounded-lg p-6 w-96"><h2 className="text-xl font-bold mb-4">{editingCategory ? 'Edit Kategori' : 'Tambah Kategori'}</h2><div className="space-y-4"><input type="text" placeholder="Nama Kategori" className="w-full px-3 py-2 border rounded-lg" value={categoryForm.name} onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })} /><textarea placeholder="Deskripsi" className="w-full px-3 py-2 border rounded-lg" rows={3} value={categoryForm.description} onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })} /><div className="flex gap-3"><button onClick={handleSaveCategory} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex-1">Simpan</button><button onClick={() => { setShowCategoryModal(false); setEditingCategory(null); }} className="bg-gray-500 text-white px-4 py-2 rounded-lg">Batal</button></div></div></div></div>)}

      {showConfigModal && (<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"><div className="bg-white rounded-lg p-6 w-96"><h2 className="text-xl font-bold mb-4">Konfirmasi Simpan</h2><p>Apakah Anda yakin ingin menyimpan perubahan konfigurasi?</p><div className="flex gap-3 mt-4"><button onClick={handleSaveConfig} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex-1">Ya, Simpan</button><button onClick={() => setShowConfigModal(false)} className="bg-gray-500 text-white px-4 py-2 rounded-lg">Batal</button></div></div></div>)}
    </div>
  );
}