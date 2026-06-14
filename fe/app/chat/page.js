'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/authContext';
import api from '@/lib/axios';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';

export default function ChatPage() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const laporanIdParam = searchParams.get('laporan_id');
  
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef(null);
  
  const isAdmin = user?.role === 'admin';
  const isSuperAdmin = user?.role === 'super_admin';
  const selectedRoomRef = useRef(null);

  useEffect(() => {
    selectedRoomRef.current = selectedRoom;
  }, [selectedRoom]);

  useEffect(() => {
    if (user) {
      fetchRooms();
      fetchUnreadCount();
    }
  }, [user]);

  useEffect(() => {
    if (selectedRoom) {
      markAsRead(selectedRoom.id);
    }
  }, [selectedRoom]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Auto-refresh messages every 5 seconds
  useEffect(() => {
    if (!selectedRoom) return;
    
    const interval = setInterval(() => {
      if (selectedRoomRef.current) {
        fetchMessages(selectedRoomRef.current.id);
      }
    }, 5000);
    
    return () => clearInterval(interval);
  }, [selectedRoom]);

  // Auto-refresh rooms every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchRooms();
      fetchUnreadCount();
    }, 10000);
    
    return () => clearInterval(interval);
  }, []);

  // Jika ada parameter laporan_id, pilih room tersebut
  useEffect(() => {
    if (laporanIdParam && rooms.length > 0 && !selectedRoom) {
      const room = rooms.find(r => String(r.laporan_id) === String(laporanIdParam));
      if (room) {
        handleSelectRoom(room);
      }
    }
  }, [rooms, laporanIdParam, selectedRoom]);

  const fetchRooms = async () => {
    try {
      let url;
      if (isSuperAdmin) {
        url = '/chat/rooms/all';
      } else {
        url = '/chat/rooms';
      }
      const response = await api.get(url);
      setRooms(response.data || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching rooms:', error);
      setLoading(false);
    }
  };

  const fetchMessages = async (roomId) => {
    try {
      const response = await api.get(`/chat/room/${roomId}?_=${Date.now()}`);
      let messagesData = [];
      if (response.data && Array.isArray(response.data.messages)) {
        messagesData = response.data.messages;
      }
      setMessages(messagesData);
      return response.data;
    } catch (error) {
      console.error('Error fetching messages:', error);
      setMessages([]);
      return null;
    }
  };

  const fetchUnreadCount = async () => {
    if (isSuperAdmin) {
      setUnreadCount(0);
      return;
    }
    try {
      const response = await api.get('/chat/unread');
      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  const markAsRead = async (roomId) => {
    if (isSuperAdmin) return;
    try {
      await api.put(`/chat/read/${roomId}`);
      fetchUnreadCount();
      fetchRooms();
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const sendMessage = async () => {
    if (isSuperAdmin) {
      toast.error('Super Admin hanya bisa memantau chat');
      return;
    }
    
    if (!selectedRoom) {
      toast.error('Pilih percakapan terlebih dahulu');
      return;
    }
    if (!newMessage.trim()) {
      toast.error('Pesan tidak boleh kosong');
      return;
    }
    
    setSending(true);
    try {
      const response = await api.post('/chat/message', {
        room_id: selectedRoom.id,
        message: newMessage
      });
      
      const newMsg = {
        id: response.data.id || Date.now(),
        room_id: selectedRoom.id,
        sender_id: user?.id,
        sender_name: user?.name,
        sender_role: user?.role,
        message: newMessage,
        created_at: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, newMsg]);
      setNewMessage('');
      await fetchRooms();
      
    } catch (error) {
      console.error('Send message error:', error);
      toast.error(error.response?.data?.message || 'Gagal mengirim pesan');
    } finally {
      setSending(false);
    }
  };

  const handleSelectRoom = async (room) => {
    if (selectedRoom?.id === room.id) return;
    setSelectedRoom(room);
    await fetchMessages(room.id);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: 'bg-yellow-100 text-yellow-800',
      diproses: 'bg-blue-100 text-blue-800',
      selesai: 'bg-green-100 text-green-800',
      approved: 'bg-green-100 text-green-800',
      ditolak: 'bg-red-100 text-red-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return statusMap[status] || 'bg-gray-100';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-80' : 'w-20'} bg-white shadow-lg transition-all duration-300 flex flex-col h-full`}>
        <div className="p-4 border-b bg-blue-600 text-white">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">💬</span>
            {sidebarOpen && <span className="font-bold text-lg">Percakapan</span>}
          </div>
          {sidebarOpen && (
            <p className="text-sm text-blue-100 mt-1">
              {isSuperAdmin ? 'Monitoring semua chat' : 'Chat dengan petugas'}
            </p>
          )}
        </div>
        
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)} 
          className="absolute -right-3 top-20 bg-white rounded-full p-1 shadow-md"
        >
          {sidebarOpen ? '◀' : '▶'}
        </button>
        
        <div className="flex-1 overflow-y-auto">
          {rooms.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              <div className="text-4xl mb-2">💬</div>
              <p>Belum ada percakapan</p>
            </div>
          ) : (
            rooms.map((room) => (
              <div
                key={room.id}
                onClick={() => handleSelectRoom(room)}
                className={`p-4 border-b hover:bg-gray-50 cursor-pointer transition ${
                  selectedRoom?.id === room.id ? 'bg-blue-50' : ''
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800 truncate">{room.laporan_title}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {room.user_name}
                      {room.admin_name && ` · Ditangani oleh ${room.admin_name}`}
                      {!room.admin_name && ' · Belum ada petugas'}
                    </p>
                    {room.last_message && (
                      <p className="text-xs text-gray-400 truncate mt-1">
                        {room.last_message.length > 40 ? room.last_message.substring(0, 40) + '...' : room.last_message}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    {room.last_message_time && (
                      <p className="text-xs text-gray-400">{formatDate(room.last_message_time)}</p>
                    )}
                    {!isSuperAdmin && room.unread_count > 0 && (
                      <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5 mt-1 inline-block">
                        {room.unread_count}
                      </span>
                    )}
                  </div>
                </div>
                <div className="mt-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusBadge(room.laporan_status)}`}>
                    {room.laporan_status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
        
        <div className="p-4 border-t bg-gray-50">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
              {user?.name?.charAt(0) || 'U'}
            </div>
            {sidebarOpen && (
              <div>
                <div className="text-sm font-medium">{user?.name || 'User'}</div>
                <div className="text-xs text-gray-500">
                  {user?.role === 'super_admin' ? 'Super Admin (Monitoring)' : user?.role === 'admin' ? 'Admin' : 'Warga'}
                </div>
              </div>
            )}
          </div>
          {!isSuperAdmin && unreadCount > 0 && sidebarOpen && (
            <div className="mt-2 text-xs text-red-500">
              {unreadCount} pesan belum dibaca
            </div>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col h-full">
        {!selectedRoom ? (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <div className="text-6xl mb-4">💬</div>
              <h2 className="text-xl font-semibold text-gray-600">Pilih percakapan</h2>
              <p className="text-gray-400">Klik chat dari daftar di samping</p>
            </div>
          </div>
        ) : (
          <>
            {/* Chat Header - DENGAN INFO ADMIN BERTUGAS */}
            <div className="bg-white shadow-sm p-4 border-b sticky top-0 z-10">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="font-semibold text-gray-800">{selectedRoom.laporan_title}</h2>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="text-sm text-gray-500">
                      👤 {selectedRoom.user_name}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusBadge(selectedRoom.laporan_status)}`}>
                      {selectedRoom.laporan_status}
                    </span>
                  </div>
                  
                  {/* ✅ INFO ADMIN YANG BERTUGAS - TAMPIL DI HEADER */}
                  <div className="mt-2 pt-2 border-t border-gray-100">
                    {selectedRoom.admin_name ? (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-green-600">✅ Ditangani oleh:</span>
                        <span className="text-sm font-medium text-green-700 bg-green-50 px-2 py-0.5 rounded-full">
                          {selectedRoom.admin_name}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-yellow-600">⏳ Menunggu petugas:</span>
                        <span className="text-sm text-yellow-600">Akan segera ditanggapi</span>
                      </div>
                    )}
                  </div>
                </div>
                <Link 
                  href={`/laporan/${selectedRoom.laporan_id}`} 
                  className="text-blue-600 text-sm hover:underline"
                >
                  Lihat Laporan →
                </Link>
              </div>
              
              {isSuperAdmin && (
                <div className="mt-2 text-xs text-gray-400 border-t pt-2">
                  🔍 Mode Monitoring - Anda hanya bisa melihat, tidak bisa mengirim pesan
                </div>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
              {messages.length === 0 ? (
                <div className="text-center text-gray-400 py-8">
                  <p>Belum ada pesan</p>
                  {!isSuperAdmin && (
                    <p className="text-sm">Kirim pesan pertama untuk memulai diskusi</p>
                  )}
                </div>
              ) : (
                messages.map((msg) => {
                  const isSender = msg.sender_id === user?.id;
                  const isAdminMsg = msg.sender_role === 'admin';
                  const isUserMsg = msg.sender_role === 'user';
                  
                  return (
                    <div key={msg.id} className={`flex ${isSender ? 'justify-end' : 'justify-start'} mb-3`}>
                      <div className={`max-w-xs lg:max-w-md rounded-lg p-3 ${isSender ? 'bg-blue-500 text-white' : 'bg-white border shadow-sm'}`}>
                        <div className="text-xs opacity-75 mb-1 flex items-center gap-2 flex-wrap">
                          <span className="font-medium">{msg.sender_name}</span>
                          {isAdminMsg && !isSender && (
                            <span className="text-xs bg-purple-100 text-purple-700 px-1 rounded">Admin</span>
                          )}
                          {isUserMsg && !isSender && (
                            <span className="text-xs bg-green-100 text-green-700 px-1 rounded">Pelapor</span>
                          )}
                          <span className="text-xs text-gray-400">{formatDate(msg.created_at)}</span>
                        </div>
                        <p className="text-sm break-words">{msg.message}</p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Message */}
            <div className="bg-white p-4 border-t">
              {isSuperAdmin ? (
                <div className="text-center text-gray-400 py-2 bg-gray-50 rounded-lg">
                  🔍 Mode Monitoring - Anda hanya bisa melihat percakapan
                </div>
              ) : (
                <>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                      placeholder={isAdmin ? "Tulis pesan untuk warga..." : "Tulis pesan untuk petugas..."}
                      className="flex-1 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      onClick={sendMessage}
                      disabled={sending}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                      {sending ? '...' : 'Kirim'}
                    </button>
                  </div>
                  {!isAdmin && !selectedRoom.admin_name && (
                    <p className="text-xs text-gray-400 mt-2">
                      Pesan Anda akan diteruskan ke petugas yang bertugas
                    </p>
                  )}
                  {isAdmin && (
                    <p className="text-xs text-gray-400 mt-2">
                      Anda adalah petugas yang ditugaskan untuk chat ini
                    </p>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}