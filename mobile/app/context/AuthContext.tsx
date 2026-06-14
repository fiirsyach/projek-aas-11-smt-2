import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authAPI } from '../../services/api';
import { storeToken, storeUser, removeToken, removeUser, getUser, User } from '../../utils/storage';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string; user?: User }>;
  logout: () => Promise<void>;
  hasRole: (roles: string | string[]) => boolean;
  isMobileUser: boolean; // ← TAMBAHKAN INI
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStoredUser();
  }, []);

  const loadStoredUser = async () => {
    try {
      const storedUser = await getUser();
      console.log('Loaded stored user:', storedUser);
      if (storedUser) {
        // Jika user yang tersimpan adalah admin/super admin, hapus
        if (storedUser.role === 'admin' || storedUser.role === 'super_admin') {
          console.log('Admin/Super Admin detected, clearing storage');
          await removeToken();
          await removeUser();
          setUser(null);
        } else {
          setUser(storedUser);
        }
      }
    } catch (error) {
      console.error('Error loading user:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      console.log('🔐 Login attempt:', email);
      const response = await authAPI.login({ email, password });
      console.log('✅ Login response:', response.data);
      
      const { token, user: userData } = response.data;
      
      // Cek role - mobile hanya untuk user
      if (userData.role === 'admin' || userData.role === 'super_admin') {
        console.log('❌ Admin/Super Admin not allowed on mobile');
        return { 
          success: false, 
          message: 'Akun admin/super admin hanya dapat diakses melalui website. Silakan login dengan akun warga biasa.' 
        };
      }
      
      await storeToken(token);
      await storeUser(userData);
      setUser(userData);
      
      return { success: true, user: userData };
    } catch (error: any) {
      console.error('❌ Login error:', error.message);
      const message = error.response?.data?.message || error.message || 'Login gagal';
      return { success: false, message };
    }
  };

  const logout = async () => {
    await removeToken();
    await removeUser();
    setUser(null);
  };

  const hasRole = (roles: string | string[]) => {
    if (!user) return false;
    if (typeof roles === 'string') return user.role === roles;
    return roles.includes(user.role);
  };

  // Hanya user biasa yang dianggap sebagai mobile user
  const isMobileUser = user?.role === 'user';

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, hasRole, isMobileUser }}>
      {children}
    </AuthContext.Provider>
  );
};