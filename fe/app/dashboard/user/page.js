'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/authContext';
import api from '@/lib/axios';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import ChatPage from '../../chat/page';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

export default function UserDashboard() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [myLaporan, setMyLaporan] = useState([]);
  const [allLaporan, setAllLaporan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('beranda');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', lokasi: '', description: '' });
  const [selectedImage, setSelectedImage] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    fetchData();
    fetchUnreadCount();
  }, [user]);

  useEffect(() => {
  if (activeMenu === 'chat') {
    api.put('/chat/read-all')
      .catch(err => console.error(err));
  }
}, [activeMenu]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [myRes, allRes] = await Promise.all([
        api.get(`/laporan?user_id=${user?.id}`),
        api.get('/laporan')
      ]);
      setMyLaporan(myRes.data);
      setAllLaporan(allRes.data);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return null;
    if (imageUrl.startsWith('http')) return imageUrl;
    const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000';
    return `${baseUrl}${imageUrl}`;
  };

  const handleDelete = async (id) => {
    if (confirm('Apakah Anda yakin ingin menghapus laporan ini?')) {
      try {
        await api.delete(`/laporan/${id}`);
        toast.success('Laporan berhasil dihapus');
        fetchData();
      } catch (error) {
        toast.error('Gagal menghapus laporan');
      }
    }
  };

  const handleEdit = (laporan) => {
    setEditingId(laporan.id);
    setEditForm({
      title: laporan.title,
      lokasi: laporan.lokasi || '',
      description: laporan.description
    });
  };

  const handleUpdate = async (id) => {
    try {
      await api.put(`/laporan/${id}`, editForm);
      toast.success('Laporan berhasil diupdate');
      setEditingId(null);
      fetchData();
    } catch (error) {
      toast.error('Gagal mengupdate laporan');
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: { label: 'Pending', class: 'bg-yellow-100 text-yellow-800', icon: '⏳' },
      diproses: { label: 'Diproses', class: 'bg-blue-100 text-blue-800', icon: '🔄' },
      selesai: { label: 'Selesai', class: 'bg-green-100 text-green-800', icon: '✅' },
      approved: { label: 'Selesai', class: 'bg-green-100 text-green-800', icon: '✅' },
      ditolak: { label: 'Ditolak', class: 'bg-red-100 text-red-800', icon: '❌' },
      rejected: { label: 'Ditolak', class: 'bg-red-100 text-red-800', icon: '❌' }
    };
    return statusMap[status] || statusMap.pending;
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await api.get('/chat/unread');
      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error('Error unread:', error);
    }
  };

  const menuItems = [
  { id: 'beranda', label: 'Beranda', icon: '🏠' },
  { id: 'laporan-saya', label: 'Laporan Saya', icon: '📝' },
  { id: 'laporan-publik', label: 'Laporan Publik', icon: '🌍' },
  { id: 'chat', label: 'Pesan', icon: '💬', badge: unreadCount },
  { id: 'notifikasi', label: 'Notifikasi', icon: '🔔' },
];

  const stats = {
    total: myLaporan.length,
    pending: myLaporan.filter(l => l.status === 'pending').length,
    diproses: myLaporan.filter(l => l.status === 'diproses').length,
    selesai: myLaporan.filter(l => l.status === 'selesai' || l.status === 'approved').length,
    ditolak: myLaporan.filter(l => l.status === 'ditolak' || l.status === 'rejected').length,
  };

  // Pie Chart Data untuk Status Laporan Saya
  const pieData = {
    labels: ['Pending', 'Diproses', 'Selesai', 'Ditolak'],
    datasets: [{
      label: 'Status Laporan',
      data: [stats.pending, stats.diproses, stats.selesai, stats.ditolak],
      backgroundColor: ['#f59e0b', '#3b82f6', '#10b981', '#ef4444'],
      borderWidth: 2,
    }],
  };

  // Bar Chart Data untuk Laporan per Bulan
  const getMonthlyData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const monthlyCount = new Array(12).fill(0);
    myLaporan.forEach(laporan => {
      const month = new Date(laporan.created_at).getMonth();
      monthlyCount[month]++;
    });
    return {
      labels: months,
      datasets: [{
        label: 'Jumlah Laporan',
        data: monthlyCount,
        backgroundColor: '#3b82f6',
        borderRadius: 8,
      }],
    };
  };

  const pieOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' }, title: { display: true, text: 'Status Laporan Saya' } } };
  const barOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' }, title: { display: true, text: 'Laporan per Bulan' } } };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-gradient-to-b from-blue-600 to-blue-800 shadow-lg transition-all duration-300 flex flex-col fixed h-full z-20`}>
        <div className="p-4 border-b border-blue-500">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">📢</span>
            {sidebarOpen && <span className="font-bold text-lg text-white">SpeakUp</span>}
          </div>
          {sidebarOpen && <div className="text-sm text-blue-200 mt-1">Warga</div>}
        </div>
        <nav className="flex-1 p-2">
          {menuItems.map((item) => {
            if (item.href) {
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg mb-1 transition ${
                    activeMenu === item.id
                      ? 'bg-white text-blue-600'
                      : 'text-white hover:bg-blue-700'
                  }`}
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
                </Link>
              );
            }

            return (
              <button
                key={item.id}
                onClick={async () => {
                  setActiveMenu(item.id);

                  if (item.id === 'chat') {
                    try {
                      await api.put('/chat/read-all');
                      setUnreadCount(0);
                    } catch (error) {
                      console.error(error);
                    }
                  }
                }}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg mb-1 transition ${
                  activeMenu === item.id
                    ? 'bg-white text-blue-600'
                    : 'text-white hover:bg-blue-700'
                }`}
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
            );
          })}
        </nav>
        <div className="p-4 border-t border-blue-500">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-blue-600 text-sm font-bold">
              {user?.name?.charAt(0) || 'U'}
            </div>
            {sidebarOpen && (
              <div className="flex-1">
                <div className="text-sm font-medium text-white truncate">{user?.name || 'Warga'}</div>
                <div className="text-xs text-blue-200 truncate">{user?.email || 'warga@email.com'}</div>
              </div>
            )}
          </div>
          {sidebarOpen && (
            <button onClick={logout} className="mt-3 w-full text-left text-sm text-blue-200 hover:text-white flex items-center gap-2">
              <span>🚪</span> Logout
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        <div className="bg-white shadow-sm p-4 flex justify-between items-center sticky top-0 z-10">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-600 text-xl">☰</button>
          <div className="flex items-center space-x-4">
            <span className="text-gray-600 text-sm hidden md:inline">Warga</span>
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white">
              {user?.name?.charAt(0) || 'W'}
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* BERANDA */}
          {activeMenu === 'beranda' && (
            <>
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 mb-6 text-white">
                <h1 className="text-2xl font-bold mb-2">Selamat Datang, {user?.name}! 👋</h1>
                <p className="text-blue-100">Pantau dan kelola pengaduan Anda di sini</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-lg shadow p-4 text-center"><div className="text-3xl font-bold text-blue-600">{stats.total}</div><div className="text-gray-500 text-sm">Total Laporan</div></div>
                <div className="bg-white rounded-lg shadow p-4 text-center"><div className="text-3xl font-bold text-yellow-600">{stats.pending}</div><div className="text-gray-500 text-sm">Pending</div></div>
                <div className="bg-white rounded-lg shadow p-4 text-center"><div className="text-3xl font-bold text-blue-600">{stats.diproses}</div><div className="text-gray-500 text-sm">Diproses</div></div>
                <div className="bg-white rounded-lg shadow p-4 text-center"><div className="text-3xl font-bold text-green-600">{stats.selesai}</div><div className="text-gray-500 text-sm">Selesai</div></div>
              </div>

              <div className="mb-6">
                <Link href="/laporan/baru" className="bg-blue-600 text-white px-6 py-3 rounded-lg inline-flex items-center gap-2 hover:bg-blue-700 transition shadow-md">
                  <span className="text-xl">+</span> Buat Laporan Baru
                </Link>
              </div>

              {/* Grafik */}
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white rounded-lg shadow p-4">
                  <div className="h-64">
                    <Pie data={pieData} options={pieOptions} />
                  </div>
                </div>
                <div className="bg-white rounded-lg shadow p-4">
                  <div className="h-64">
                    <Bar data={getMonthlyData()} options={barOptions} />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-semibold text-gray-700">📋 Laporan Terbaru Saya</h2>
                  <button onClick={() => setActiveMenu('laporan-saya')} className="text-blue-600 text-sm hover:underline">Lihat semua →</button>
                </div>
                {myLaporan.length === 0 ? (
                  <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
                    <div className="text-4xl mb-2">📭</div>
                    <p>Belum ada laporan</p>
                    <Link href="/laporan/baru" className="text-blue-600 hover:underline mt-2 inline-block">Buat laporan pertama</Link>
                  </div>
                ) : (
                  myLaporan.slice(0, 3).map((laporan) => {
                    const status = getStatusBadge(laporan.status);
                    return (
                      <div key={laporan.id} className="bg-white rounded-lg shadow p-4 hover:shadow-md transition">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg">{laporan.title}</h3>
                            <p className="text-sm text-gray-500 mt-1">📍 {laporan.lokasi || 'Lokasi tidak disebutkan'} · {new Date(laporan.created_at).toLocaleDateString('id-ID')}</p>
                            {laporan.image_url && (
                              <div className="mt-2">
                                <img src={getImageUrl(laporan.image_url)} alt="Bukti" className="h-24 w-auto object-cover rounded-lg cursor-pointer" onClick={() => setSelectedImage(getImageUrl(laporan.image_url))} />
                              </div>
                            )}
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.class}`}>{status.icon} {status.label}</span>
                        </div>
                        <div className="mt-3 flex justify-between items-center">
                          <span className="text-sm text-gray-400">💬 0 komentar</span>
                          <Link href={`/laporan/${laporan.id}`} className="text-blue-600 text-sm hover:underline">Lihat Detail →</Link>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}

          {/* LAPORAN SAYA */}
          {activeMenu === 'laporan-saya' && (
            <div>
              <h1 className="text-2xl font-bold mb-6">📝 Laporan Saya</h1>
              <div className="space-y-4">
                {myLaporan.length === 0 ? (
                  <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
                    <div className="text-4xl mb-2">📭</div>
                    <p>Belum ada laporan</p>
                    <Link href="/laporan/baru" className="text-blue-600 hover:underline mt-2 inline-block">Buat laporan pertama</Link>
                  </div>
                ) : (
                  myLaporan.map((laporan) => {
                    const status = getStatusBadge(laporan.status);
                    return (
                      <div key={laporan.id} className="bg-white rounded-lg shadow p-4">
                        {editingId === laporan.id ? (
                          <div className="space-y-3">
                            <input type="text" className="w-full px-3 py-2 border rounded-lg" value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} placeholder="Judul" />
                            <input type="text" className="w-full px-3 py-2 border rounded-lg" value={editForm.lokasi} onChange={(e) => setEditForm({ ...editForm, lokasi: e.target.value })} placeholder="Lokasi" />
                            <textarea className="w-full px-3 py-2 border rounded-lg" rows={3} value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} placeholder="Deskripsi" />
                            <div className="flex gap-2"><button onClick={() => handleUpdate(laporan.id)} className="bg-green-500 text-white px-4 py-2 rounded-lg">Simpan</button><button onClick={() => setEditingId(null)} className="bg-gray-500 text-white px-4 py-2 rounded-lg">Batal</button></div>
                          </div>
                        ) : (
                          <>
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <h3 className="font-semibold text-lg">{laporan.title}</h3>
                                <p className="text-sm text-gray-500 mt-1">📍 {laporan.lokasi || 'Lokasi tidak disebutkan'}</p>
                                <p className="text-gray-600 mt-2">{laporan.description}</p>
                                {laporan.image_url && <img src={getImageUrl(laporan.image_url)} alt="Bukti" className="h-32 w-auto object-cover rounded-lg mt-2 cursor-pointer" onClick={() => setSelectedImage(getImageUrl(laporan.image_url))} />}
                                <div className="flex gap-2 mt-3">
                                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.class}`}>{status.icon} {status.label}</span>
                                  <span className="text-xs text-gray-400 mt-1">{new Date(laporan.created_at).toLocaleDateString('id-ID')}</span>
                                  <Link href={`/laporan/${laporan.id}`} className="text-blue-600 text-sm hover:underline ml-2 mt-0.5">Lihat Detail →</Link>
                                </div>
                                {laporan.tanggapan && (
                                  <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                                    <p className="text-sm font-medium text-blue-700">📌 Tanggapan Petugas:</p>
                                    <p className="text-sm text-gray-600">{laporan.tanggapan}</p>
                                  </div>
                                )}
                              </div>
                              {laporan.status === 'pending' && (
                                <div className="flex gap-2">
                                  <button onClick={() => handleEdit(laporan)} className="text-blue-600 hover:text-blue-800">✏️ Edit</button>
                                  <button onClick={() => handleDelete(laporan.id)} className="text-red-600 hover:text-red-800">🗑️ Hapus</button>
                                </div>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* LAPORAN PUBLIK */}
          {activeMenu === 'laporan-publik' && (
            <div>
              <h1 className="text-2xl font-bold mb-2">🌍 Laporan Publik</h1>
              <p className="text-gray-500 mb-6">Laporan dari seluruh masyarakat</p>
              <div className="space-y-4">
                {allLaporan.length === 0 ? (
                  <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
                    <div className="text-4xl mb-2">🌍</div>
                    <p>Belum ada laporan dari warga lain</p>
                  </div>
                ) : (
                  allLaporan.map((laporan) => {
                    const status = getStatusBadge(laporan.status);
                    const isOwner = laporan.user_id === user?.id;
                    return (
                      <div key={laporan.id} className="bg-white rounded-lg shadow p-4 hover:shadow-md transition">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <h3 className="font-semibold text-lg">{laporan.title}</h3>
                              {isOwner && <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">Laporan Saya</span>}
                            </div>
                            <p className="text-sm text-gray-500">👤 {laporan.user_name} · 📍 {laporan.lokasi || 'Lokasi tidak disebutkan'}</p>
                            <p className="text-sm text-gray-400">📅 {new Date(laporan.created_at).toLocaleDateString('id-ID')}</p>
                            {laporan.image_url && <img src={getImageUrl(laporan.image_url)} alt="Bukti" className="h-24 w-auto object-cover rounded-lg cursor-pointer" onClick={() => setSelectedImage(getImageUrl(laporan.image_url))} />}
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.class}`}>{status.icon} {status.label}</span>
                        </div>
                        <div className="mt-3 flex justify-between items-center">
                          <span className="text-sm text-gray-400">💬 0 komentar</span>
                          <Link href={`/laporan/${laporan.id}`} className="text-blue-600 text-sm hover:underline">Lihat Detail →</Link>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* CHAT */}
          {activeMenu === 'chat' && (
            <div>
              <h1 className="text-2xl font-bold mb-6">💬 Pesan</h1>

              <div className="bg-white rounded-lg shadow h-[80vh] overflow-hidden">
                <ChatPage />
              </div>
            </div>
          )}

          {/* STATISTIK */}
          {activeMenu === 'statistik' && (
            <div>
              <h1 className="text-2xl font-bold mb-6">📊 Statistik Laporan Saya</h1>
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="h-80">
                    <Pie data={pieData} options={pieOptions} />
                  </div>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="h-80">
                    <Bar data={getMonthlyData()} options={barOptions} />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="font-semibold text-lg mb-4">Ringkasan Laporan</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg"><div className="text-2xl font-bold text-blue-600">{stats.total}</div><div className="text-sm">Total Laporan</div></div>
                  <div className="text-center p-4 bg-yellow-50 rounded-lg"><div className="text-2xl font-bold text-yellow-600">{stats.pending}</div><div className="text-sm">Pending</div></div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg"><div className="text-2xl font-bold text-blue-600">{stats.diproses}</div><div className="text-sm">Diproses</div></div>
                  <div className="text-center p-4 bg-green-50 rounded-lg"><div className="text-2xl font-bold text-green-600">{stats.selesai}</div><div className="text-sm">Selesai</div></div>
                </div>
              </div>
            </div>
          )}

          {/* NOTIFIKASI */}
          {activeMenu === 'notifikasi' && (
            <div>
              <h1 className="text-2xl font-bold mb-6">🔔 Notifikasi</h1>
              <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
                <div className="text-5xl mb-4">🔔</div>
                <p>Belum ada notifikasi</p>
                <p className="text-sm mt-2">Notifikasi akan muncul ketika laporan Anda mendapat tanggapan</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Gambar */}
      {selectedImage && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50" onClick={() => setSelectedImage(null)}>
          <div className="relative max-w-4xl max-h-full p-4">
            <img src={selectedImage} alt="Preview" className="max-w-full max-h-full rounded-lg" />
            <button onClick={() => setSelectedImage(null)} className="absolute top-2 right-2 bg-white rounded-full p-2">✕</button>
          </div>
        </div>
      )}
    </div>
  );
}