'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../../context/authContext';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import api from '@/lib/axios';

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState(0);

  // Ambil jumlah pesan belum dibaca
  useEffect(() => {
    if (!user) return;

    const fetchUnreadCount = async () => {
      try {
        const response = await api.get('/chat/unread');
        setUnreadCount(response.data.unreadCount);
      } catch (error) {
        console.error('Error fetching unread count:', error);
      }
    };

    fetchUnreadCount();
    
    // Refresh setiap 5 detik
    const interval = setInterval(fetchUnreadCount, 5000);
    return () => clearInterval(interval);
  }, [user]);

  // Fungsi untuk mendapatkan link dashboard berdasarkan role
  const getDashboardLink = () => {
    if (!user) return '/dashboard';
    if (user.role === 'super_admin') return '/dashboard/super-admin';
    if (user.role === 'admin') return '/dashboard/admin';
    return '/dashboard/user';
  };

  // Fungsi untuk mendapatkan label dashboard berdasarkan role
  const getDashboardLabel = () => {
    if (!user) return 'Dashboard';
    if (user.role === 'super_admin') return 'Dashboard Super Admin';
    if (user.role === 'admin') return 'Dashboard Admin';
    return 'Dashboard';
  };

  const navLinks = [
    { href: getDashboardLink(), label: getDashboardLabel(), icon: '🏠' },
    { href: '/laporan', label: 'Laporan', icon: '📋' },
    { href: '/chat', label: 'Pesan', icon: '💬' },
    { href: '/laporan/baru', label: 'Buat Laporan', icon: '✏️' },
  ];

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link href={getDashboardLink()} className="flex items-center space-x-2">
            <span className="text-2xl">📢</span>
            <span className="font-bold text-xl text-gray-800">SpeakUp</span>
          </Link>

          <div className="hidden md:flex items-center space-x-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition relative ${
                  pathname === link.href
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <span>{link.icon}</span>
                <span>{link.label}</span>
                {link.label === 'Pesan' && unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>
            ))}
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-gray-700">{user?.name}</p>
              <p className="text-xs text-gray-500 capitalize">
                {user?.role === 'super_admin' ? 'Super Admin' : user?.role}
              </p>
            </div>
            <button
              onClick={logout}
              className="flex items-center space-x-1 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition"
            >
              <span>🚪</span>
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}