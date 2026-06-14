import axios from 'axios';
import { getToken } from '../utils/storage';
import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system'; // Tambahkan ini

// ⚠️ GANTI DENGAN IP KOMPUTER ANDA ⚠️
const IP_ADDRESS = '192.168.137.1'; // ← GANTI INI!
const PORT = '5000';

const API_BASE_URL = `http://${IP_ADDRESS}:${PORT}/api`;
const STATIC_BASE_URL = `http://${IP_ADDRESS}:${PORT}`;

console.log('🔗 API URL:', API_BASE_URL);
console.log('🖼️ Static URL:', STATIC_BASE_URL);

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 30000,
});

// Helper untuk mendapatkan URL gambar
export const getImageUrl = (imageUrl: string | null | undefined): string | null => {
  if (!imageUrl) return null;
  
  // Jika sudah URL lengkap
  if (imageUrl.startsWith('http')) {
    return imageUrl;
  }
  
  // Hapus karakter yang tidak perlu
  let cleanPath = imageUrl.trim();
  
  // Pastikan path dimulai dengan /
  if (!cleanPath.startsWith('/')) {
    cleanPath = '/' + cleanPath;
  }
  
  // Hapus double slash
  cleanPath = cleanPath.replace(/\/+/g, '/');
  
  return `${STATIC_BASE_URL}${cleanPath}`;
};

export const testImageUrl = async (imageUrl: string): Promise<boolean> => {
  try {
    const response = await fetch(imageUrl, { method: 'HEAD' });
    console.log(`🖼️ Image test: ${imageUrl} -> ${response.status}`);
    return response.ok;
  } catch (error) {
    console.error(`❌ Image test failed: ${imageUrl}`, error);
    return false;
  }
};

// Helper untuk konversi URI ke file object yang benar
const prepareImageFile = async (imageAsset: any): Promise<any> => {
  if (!imageAsset?.uri) return null;

  try {
    let uri = imageAsset.uri;
    
    // Untuk Expo, gunakan FileSystem untuk mendapatkan file yang benar
    if (uri.startsWith('file://')) {
      // Sudah dalam format file://
    } else if (uri.startsWith('content://')) {
      // Untuk Android content URI, copy ke cache directory
      const filename = `photo_${Date.now()}.jpg`;
      // Beberapa versi typing expo-file-system mungkin tidak mendefinisikan cacheDirectory
      const cacheDir = (FileSystem as any).cacheDirectory || (FileSystem as any).documentDirectory || '';
      const newUri = cacheDir + filename;
      await FileSystem.copyAsync({ from: uri, to: newUri });
      uri = newUri;
    }

    // Dapatkan ekstensi file
    const getFileExtension = (fileUri: string) => {
      const match = fileUri.match(/\.(\w+)$/);
      if (match) return match[1];
      if (fileUri.includes('image/jpeg')) return 'jpg';
      if (fileUri.includes('image/png')) return 'png';
      return 'jpg';
    };

    const ext = getFileExtension(uri);
    const mimeType = imageAsset.mimeType || imageAsset.type || `image/${ext}`;
    const fileName = imageAsset.fileName || `photo_${Date.now()}.${ext}`;

    // Untuk Expo, gunakan FileSystem untuk membaca file
    const fileInfo = await FileSystem.getInfoAsync(uri);
    if (!fileInfo.exists) {
      console.error('File tidak ditemukan:', uri);
      return null;
    }

    // Buat file object untuk FormData
    const imageFile = {
      uri: uri,
      type: mimeType,
      name: fileName,
    };

    console.log('📷 Prepared image file:', {
      uri: uri.substring(0, 50) + '...',
      type: mimeType,
      name: fileName,
      size: fileInfo.size
    });

    return imageFile;
  } catch (error) {
    console.error('Error preparing image:', error);
    return null;
  }
};

// Interceptor untuk token
api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Helper untuk test koneksi
export const testConnection = async (): Promise<boolean> => {
    try {
        const response = await api.get('/');
        return response.status === 200;
    } catch (error) {
        console.error('Connection test failed:', error);
        return false;
    }
};

// Interceptor untuk response
api.interceptors.response.use(
    (response) => {
        console.log(`📥 ${response.status} ${response.config.url}`);
        return response;
    },
    (error) => {
        console.error('❌ API Error:', error.message);
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else if (error.request) {
            console.error('No response from server');
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
  login: (data: { email: string; password: string }) => api.post('/auth/login', data),
  register: (data: { name: string; email: string; password: string }) => api.post('/auth/register', data),

  getMe: () => api.get('/auth/me'),
};

export const laporanAPI = {
  getAll: (params?: { user_id?: number; status?: string; search?: string }) =>
    api.get('/laporan', { params }),
  getById: (id: number) => api.get(`/laporan/${id}`),
  
  create: async (data: {
  title: string;
  lokasi?: string;
  description: string;
  category_id?: number | null;
  image?: any;
}) => {
  const formData = new FormData();
  
  // Append text fields
  formData.append('title', data.title);
  formData.append('lokasi', data.lokasi || '');
  formData.append('description', data.description);
  
  if (data.category_id) {
    formData.append('category_id', String(data.category_id));
  }
  
  // Handle image file
  if (data.image && data.image.uri) {
    let uri = data.image.uri;
    
    // Untuk Expo, pastikan URI dalam format yang benar
    if (uri.startsWith('file://')) {
      uri = uri;
    }
    
    // Dapatkan filename dari URI
    const filename = data.image.name || uri.split('/').pop() || 'photo.jpg';
    
    // Tentukan MIME type
    let mimeType = data.image.type;
    if (!mimeType) {
      const ext = filename.split('.').pop()?.toLowerCase();
      const mimeTypes: Record<string, string> = {
        'jpg': 'image/jpeg',
        'jpeg': 'image/jpeg',
        'png': 'image/png',
        'gif': 'image/gif',
        'webp': 'image/webp'
      };
      mimeType = mimeTypes[ext || 'jpg'] || 'image/jpeg';
    }
    
    const imageFile = {
      uri: uri,
      type: mimeType,
      name: filename,
    } as any;
    
    console.log('📷 Uploading image:', {
      uri: uri.substring(0, 50) + '...',
      type: mimeType,
      name: filename,
    });
    
    formData.append('image', imageFile);
  }
  
  const token = await getToken();
  
  const response = await axios.post(`${API_BASE_URL}/laporan`, formData, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'multipart/form-data',
    },
    timeout: 60000,
  });
  
  return response;
},
  
  updateStatus: (id: number, status: string) => api.put(`/laporan/${id}/status`, { status }),
  delete: (id: number) => api.delete(`/laporan/${id}`),
  addTanggapan: (id: number, tanggapan: string) => api.post(`/laporan/${id}/tanggapan`, { tanggapan }),
};

// Comment API
export const commentAPI = {
    create: (data: { laporan_id: number; comment: string; parent_id?: number }) =>
        api.post('/comments', data),
    getByLaporan: (laporanId: number) => api.get(`/comments/laporan/${laporanId}`),
    delete: (id: number) => api.delete(`/comments/${id}`),
    update: (id: number, comment: string) => api.put(`/comments/${id}`, { comment }),
};

// User API
export const userAPI = {
    getAll: () => api.get('/users'),
    create: (data: { name: string; email: string; password: string; role: string }) =>
        api.post('/users', data),
    update: (id: number, data: { name: string; email: string; role: string }) =>
        api.put(`/users/${id}`, data),
    delete: (id: number) => api.delete(`/users/${id}`),
};

// Category API
export const categoryAPI = {
    getAll: () => api.get('/categories'),
    create: (data: { name: string; description: string }) => api.post('/categories', data),
    update: (id: number, data: { name: string; description: string }) =>
        api.put(`/categories/${id}`, data),
    delete: (id: number) => api.delete(`/categories/${id}`),
};

export const chatAPI = {
    // Get all rooms for current user
    getRooms: () => api.get('/chat/rooms'),
    
    // Get or create room by laporan_id
    getOrCreateRoom: (laporanId: number) => api.get(`/chat/laporan/${laporanId}`),
    
    // Get messages by room_id
    getMessages: (roomId: number) => api.get(`/chat/room/${roomId}`),
    
    // Send message
    sendMessage: (roomId: number, message: string) => 
        api.post('/chat/message', { room_id: roomId, message }),
    
    // Mark messages as read
    markAsRead: (roomId: number) => api.put(`/chat/read/${roomId}`),
    
    // Mark all messages as read
    markAllAsRead: () => api.put('/chat/read-all'),
    
    // Get unread count
    getUnreadCount: () => api.get('/chat/unread'),
    
    // Get all rooms (super admin only)
    getAllRooms: () => api.get('/chat/rooms/all'),
};

export default api;