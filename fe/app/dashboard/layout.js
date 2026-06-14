'use client';

import { useAuth } from '../../context/authContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';

export default function DashboardLayout({ children }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const getDashboardLink = () => {
    if (user.role === 'super_admin') return '/dashboard/super-admin';
    if (user.role === 'admin') return '/dashboard/admin';
    return '/dashboard/user';
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <Link href={getDashboardLink()} className="flex items-center space-x-2">
              <span className="text-2xl">📢</span>
              <span className="font-bold text-xl text-gray-800">SpeakUp</span>
            </Link>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-700">{user.name}</p>
                <p className="text-xs text-gray-500 capitalize">{user.role === 'super_admin' ? 'Super Admin' : user.role}</p>
              </div>
              <button onClick={logout} className="text-red-600 hover:text-red-800">🚪 Logout</button>
            </div>
          </div>
        </div>
      </nav>
      
      {/* Content */}
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}