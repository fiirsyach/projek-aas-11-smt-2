'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/authContext';
import api from '@/lib/axios';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title, PointElement, LineElement, Filler } from 'chart.js';
import { Pie, Bar, Line } from 'react-chartjs-2';
import ChatPage from '../../chat/page';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title, PointElement, LineElement, Filler);

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [laporanList, setLaporanList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedLaporan, setSelectedLaporan] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [unreadChatCount, setUnreadChatCount] = useState(0);

  useEffect(() => {
    fetchData();
    fetchUnreadChatCount();
    
    // Auto-refresh unread count setiap 5 detik
    const interval = setInterval(() => {
      fetchUnreadChatCount();
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await api.get('/laporan');
      setLaporanList(response.data);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadChatCount = async () => {
    try {
      const response = await api.get('/chat/unread');
      setUnreadChatCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return null;
    if (imageUrl.startsWith('http')) return imageUrl;
    const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000';
    return `${baseUrl}${imageUrl}`;
  };

  const handleVerifikasi = async (id, status) => {
    try {
      await api.put(`/laporan/${id}/status`, { status });
      toast.success(`Laporan ${status === 'diproses' ? 'diverifikasi' : 'ditolak'}`);
      setShowDetailModal(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Gagal memverifikasi');
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.put(`/laporan/${id}/status`, { status });
      toast.success(`Status diubah menjadi ${status}`);
      fetchData();
    } catch (error) {
      toast.error('Gagal mengubah status');
    }
  };

  const openDetailModal = (laporan) => { setSelectedLaporan(laporan); setShowDetailModal(true); };

  const getStatusBadge = (status) => {
    const map = { 
      pending: 'bg-yellow-100 text-yellow-800', 
      diproses: 'bg-blue-100 text-blue-800', 
      selesai: 'bg-green-100 text-green-800', 
      approved: 'bg-green-100 text-green-800', 
      ditolak: 'bg-red-100 text-red-800', 
      rejected: 'bg-red-100 text-red-800' 
    };
    return map[status] || 'bg-gray-100';
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'verifikasi', label: 'Verifikasi', icon: '✅' },
    { id: 'tindaklanjut', label: 'Tindak Lanjut', icon: '📋' },
    { id: 'semua', label: 'Semua Laporan', icon: '📁' },
    { id: 'chat', label: 'Pesan', icon: '💬', badge: unreadChatCount },
  ];

  const stats = {
    total: laporanList.length,
    pending: laporanList.filter(l => l.status === 'pending').length,
    diproses: laporanList.filter(l => l.status === 'diproses').length,
    selesai: laporanList.filter(l => l.status === 'selesai' || l.status === 'approved').length,
    ditolak: laporanList.filter(l => l.status === 'ditolak' || l.status === 'rejected').length,
  };

  const pieData = {
    labels: ['Pending', 'Diproses', 'Selesai', 'Ditolak'],
    datasets: [{ 
      label: 'Status Laporan', 
      data: [stats.pending, stats.diproses, stats.selesai, stats.ditolak], 
      backgroundColor: ['#f59e0b', '#3b82f6', '#10b981', '#ef4444'], 
      borderWidth: 2 
    }],
  };

  const getCategoryData = () => {
    const categoryMap = new Map();
    laporanList.forEach(laporan => { 
      const cat = laporan.category_name || 'Tidak Berkategori'; 
      categoryMap.set(cat, (categoryMap.get(cat) || 0) + 1); 
    });
    return { 
      labels: Array.from(categoryMap.keys()), 
      datasets: [{ 
        label: 'Jumlah Laporan', 
        data: Array.from(categoryMap.values()), 
        backgroundColor: '#8b5cf6', 
        borderRadius: 8 
      }] 
    };
  };

  const getMonthlyTrendData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const monthlyCount = new Array(12).fill(0);
    laporanList.forEach(laporan => { 
      const month = new Date(laporan.created_at).getMonth(); 
      monthlyCount[month]++; 
    });
    return { 
      labels: months, 
      datasets: [{ 
        label: 'Laporan Masuk', 
        data: monthlyCount, 
        borderColor: '#8b5cf6', 
        backgroundColor: 'rgba(139, 92, 246, 0.1)', 
        fill: true, 
        tension: 0.4 
      }] 
    };
  };

  const pieOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' }, title: { display: true, text: 'Status Laporan' } } };
  const barOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' }, title: { display: true, text: 'Laporan per Kategori' } } };
  const lineOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' }, title: { display: true, text: 'Tren Laporan per Bulan' } } };

  // Reset unread count when opening chat
  const handleMenuClick = async (itemId) => {
    setActiveMenu(itemId);
    if (itemId === 'chat') {
      try {
        await api.put('/chat/read-all');
        setUnreadChatCount(0);
      } catch (error) {
        console.error('Error marking all as read:', error);
      }
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center min-h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div></div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-gradient-to-b from-purple-600 to-purple-800 shadow-lg transition-all duration-300 flex flex-col fixed h-full z-20`}>
        <div className="p-4 border-b border-purple-500">
          <div className="flex items-center space-x-2"><span className="text-2xl">📢</span>{sidebarOpen && <span className="font-bold text-lg text-white">SpeakUp</span>}</div>
          {sidebarOpen && <div className="text-sm text-purple-200 mt-1">Admin</div>}
        </div>
        <nav className="flex-1 p-2">
          {menuItems.map((item) => (
            <button 
              key={item.id} 
              onClick={() => handleMenuClick(item.id)} 
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg mb-1 transition ${activeMenu === item.id ? 'bg-white text-purple-600' : 'text-white hover:bg-purple-700'}`}
            >
              <span>{item.icon}</span>
              {sidebarOpen && (
                <div className="flex items-center justify-between w-full">
                  <span>{item.label}</span>
                  {item.badge > 0 && (
                    <span className="bg-red-500 text-white text-xs min-w-[20px] h-5 px-1 flex items-center justify-center rounded-full">
                      {item.badge}
                    </span>
                  )}
                </div>
              )}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-purple-500">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-purple-600 text-sm font-bold">{user?.name?.charAt(0) || 'A'}</div>
            {sidebarOpen && (<div className="flex-1"><div className="text-sm font-medium text-white truncate">{user?.name || 'Admin'}</div><div className="text-xs text-purple-200 truncate">{user?.email || 'admin@email.com'}</div></div>)}
          </div>
          {sidebarOpen && (<button onClick={logout} className="mt-3 w-full text-left text-sm text-purple-200 hover:text-white flex items-center gap-2"><span>🚪</span> Logout</button>)}
        </div>
      </div>

      {/* Main Content */}
      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        <div className="bg-white shadow-sm p-4 flex justify-between items-center sticky top-0 z-10">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-600 text-xl">☰</button>
          <div className="flex items-center space-x-4">
            <span className="text-gray-600 text-sm hidden md:inline">Admin</span>
            <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white">{user?.name?.charAt(0) || 'A'}</div>
          </div>
        </div>

        <div className="p-6">
          {/* DASHBOARD ADMIN */}
          {activeMenu === 'dashboard' && (
            <>
              <h1 className="text-2xl font-bold mb-6">Dashboard Admin</h1>
              
              <div className="grid md:grid-cols-5 gap-4 mb-6">
                <div className="bg-white rounded-lg shadow p-4 text-center"><div className="text-2xl font-bold">{stats.total}</div><div className="text-gray-500 text-sm">Total</div></div>
                <div className="bg-white rounded-lg shadow p-4 text-center"><div className="text-2xl font-bold text-yellow-600">{stats.pending}</div><div className="text-gray-500 text-sm">Pending</div></div>
                <div className="bg-white rounded-lg shadow p-4 text-center"><div className="text-2xl font-bold text-blue-600">{stats.diproses}</div><div className="text-gray-500 text-sm">Diproses</div></div>
                <div className="bg-white rounded-lg shadow p-4 text-center"><div className="text-2xl font-bold text-green-600">{stats.selesai}</div><div className="text-gray-500 text-sm">Selesai</div></div>
                <div className="bg-white rounded-lg shadow p-4 text-center"><div className="text-2xl font-bold text-red-600">{stats.ditolak}</div><div className="text-gray-500 text-sm">Ditolak</div></div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div className="bg-white rounded-lg shadow p-4"><div className="h-64"><Pie data={pieData} options={pieOptions} /></div></div>
                <div className="bg-white rounded-lg shadow p-4"><div className="h-64"><Bar data={getCategoryData()} options={barOptions} /></div></div>
              </div>

              <div className="bg-white rounded-lg shadow p-4 mb-6"><div className="h-64"><Line data={getMonthlyTrendData()} options={lineOptions} /></div></div>

              <div className="bg-white rounded-lg shadow">
                <h2 className="text-lg font-semibold p-4 border-b">📋 Laporan Terbaru</h2>
                <div className="divide-y">
                  {laporanList.slice(0, 5).map((laporan) => (
                    <div key={laporan.id} className="p-4 flex justify-between items-center hover:bg-gray-50">
                      <div><div className="font-medium">{laporan.title}</div><div className="text-sm text-gray-500">Oleh: {laporan.user_name}</div></div>
                      <div className="flex items-center gap-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(laporan.status)}`}>{laporan.status}</span>
                        <button onClick={() => openDetailModal(laporan)} className="text-blue-600 text-sm">Detail</button>
                        <Link href={`/chat?laporan_id=${laporan.id}`} className="bg-green-500 text-white px-2 py-1 rounded text-xs">💬 Chat</Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* VERIFIKASI */}
          {activeMenu === 'verifikasi' && (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <h2 className="text-lg font-semibold p-4 border-b bg-gray-50">✅ Verifikasi Pengaduan</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr><th className="px-4 py-3">ID</th><th className="px-4 py-3">Pelapor</th><th className="px-4 py-3">Judul</th><th className="px-4 py-3">Kategori</th><th className="px-4 py-3">Lokasi</th><th className="px-4 py-3">Aksi</th></tr>
                  </thead>
                  <tbody className="divide-y">
                    {laporanList.filter(l => l.status === 'pending').map((laporan) => (
                      <tr key={laporan.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">#{laporan.id}</td>
                        <td className="px-4 py-3">{laporan.user_name}</td>
                        <td className="px-4 py-3 font-medium">{laporan.title}</td>
                        <td className="px-4 py-3">{laporan.category_name || '-'}</td>
                        <td className="px-4 py-3">{laporan.lokasi || '-'}</td>
                        <td className="px-4 py-3">
                          <button onClick={() => openDetailModal(laporan)} className="bg-blue-500 text-white px-3 py-1 rounded text-sm">📋 Detail</button>
                          <Link href={`/chat?laporan_id=${laporan.id}`} className="bg-green-500 text-white px-2 py-1 rounded text-xs ml-1 inline-block">💬 Chat</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TINDAK LANJUT */}
          {activeMenu === 'tindaklanjut' && (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <h2 className="text-lg font-semibold p-4 border-b">📋 Ubah Status</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3">ID</th>
                      <th className="px-4 py-3">Judul</th>
                      <th className="px-4 py-3">Kategori</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Ubah</th>
                      <th className="px-4 py-3">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {laporanList.map((laporan) => (
                      <tr key={laporan.id}>
                        <td className="px-4 py-3">#{laporan.id}</td>
                        <td className="px-4 py-3">{laporan.title}</td>
                        <td className="px-4 py-3">{laporan.category_name || '-'}</td>
                        <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs ${getStatusBadge(laporan.status)}`}>{laporan.status}</span></td>
                        <td className="px-4 py-3">
                          <select defaultValue={laporan.status} onChange={(e) => handleUpdateStatus(laporan.id, e.target.value)} className="border rounded px-2 py-1">
                            <option value="pending">Pending</option>
                            <option value="diproses">Diproses</option>
                            <option value="selesai">Selesai</option>
                            <option value="ditolak">Ditolak</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <Link href={`/chat?laporan_id=${laporan.id}`} className="bg-green-500 text-white px-2 py-1 rounded text-xs">💬 Chat</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SEMUA LAPORAN */}
          {activeMenu === 'semua' && (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <h2 className="text-lg font-semibold p-4 border-b">📁 Semua Laporan</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr><th>ID</th><th>Pelapor</th><th>Judul</th><th>Kategori</th><th>Status</th><th>Tanggal</th><th>Aksi</th></tr>
                  </thead>
                  <tbody className="divide-y">
                    {laporanList.map((laporan) => (
                      <tr key={laporan.id}>
                        <td className="px-4 py-3">#{laporan.id}</td>
                        <td className="px-4 py-3">{laporan.user_name}</td>
                        <td className="px-4 py-3"><Link href={`/laporan/${laporan.id}`} className="text-blue-600 hover:underline">{laporan.title}</Link></td>
                        <td className="px-4 py-3">{laporan.category_name || '-'}</td>
                        <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs ${getStatusBadge(laporan.status)}`}>{laporan.status}</span></td>
                        <td className="px-4 py-3">{new Date(laporan.created_at).toLocaleDateString('id-ID')}</td>
                        <td className="px-4 py-3">
                          <Link href={`/chat?laporan_id=${laporan.id}`} className="bg-green-500 text-white px-2 py-1 rounded text-xs">💬 Chat</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CHAT PAGE */}
          {activeMenu === 'chat' && (
            <div className="bg-white rounded-lg shadow" style={{ height: 'calc(100vh - 120px)' }}>
              <ChatPage />
            </div>
          )}
        </div>
      </div>

      {/* Modal Detail */}
      {showDetailModal && selectedLaporan && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-start mb-4"><h2 className="text-xl font-bold">Detail Pengaduan</h2><button onClick={() => setShowDetailModal(false)}>✕</button></div>
            <div className="space-y-4">
              <div><label>Judul</label><p className="font-semibold">{selectedLaporan.title}</p></div>
              <div><label>Pelapor</label><p>{selectedLaporan.user_name}</p></div>
              <div><label>Kategori</label><p>{selectedLaporan.category_name || '-'}</p></div>
              <div><label>Lokasi</label><p>{selectedLaporan.lokasi || '-'}</p></div>
              <div><label>Deskripsi</label><p>{selectedLaporan.description}</p></div>
              {selectedLaporan.image_url && <div><label>Foto Bukti</label><img src={getImageUrl(selectedLaporan.image_url)} className="max-h-64 rounded-lg cursor-pointer" onClick={() => setSelectedImage(getImageUrl(selectedLaporan.image_url))} /></div>}
            </div>
            <div className="flex gap-3 mt-6 pt-4 border-t">
              <button onClick={() => handleVerifikasi(selectedLaporan.id, 'diproses')} className="flex-1 bg-green-500 text-white px-4 py-2 rounded-lg">✅ Setuju</button>
              <button onClick={() => handleVerifikasi(selectedLaporan.id, 'ditolak')} className="flex-1 bg-red-500 text-white px-4 py-2 rounded-lg">❌ Tolak</button>
              <Link href={`/chat?laporan_id=${selectedLaporan.id}`} className="flex-1 bg-blue-500 text-white px-4 py-2 rounded-lg text-center">💬 Chat</Link>
              <button onClick={() => setShowDetailModal(false)} className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg">Batal</button>
            </div>
          </div>
        </div>
      )}

      {selectedImage && (<div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50" onClick={() => setSelectedImage(null)}><img src={selectedImage} className="max-w-full max-h-full rounded-lg" /></div>)}
    </div>
  );
}