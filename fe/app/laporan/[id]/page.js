'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/authContext';
import api from '@/lib/axios';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function DetailLaporanPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [laporan, setLaporan] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [editingComment, setEditingComment] = useState(null);
  const [editCommentText, setEditCommentText] = useState('');

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return null;
    if (imageUrl.startsWith('http')) return imageUrl;
    const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000';
    return `${baseUrl}${imageUrl}`;
  };

  const fetchDetail = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/laporan/${id}`);
      setLaporan(response.data);
      const commentsRes = await api.get(`/comments/laporan/${id}`);
      const komentarWarga = commentsRes.data.filter(c => c.parent_id === null);
      setComments(komentarWarga);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Gagal memuat detail laporan');
      router.push('/dashboard/user');
    } finally {
      setLoading(false);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) {
      toast.error('Komentar tidak boleh kosong');
      return;
    }
    try {
      await api.post('/comments', {
        laporan_id: parseInt(id),
        comment: newComment,
        parent_id: null,
        is_balasan_tanggapan: false
      });
      toast.success('Komentar ditambahkan');
      setNewComment('');
      fetchDetail();
    } catch (error) {
      toast.error('Gagal menambah komentar');
    }
  };

  const handleReply = async (parentId) => {
    if (!replyText.trim()) {
      toast.error('Balasan tidak boleh kosong');
      return;
    }
    try {
      await api.post('/comments', {
        laporan_id: parseInt(id),
        comment: replyText,
        parent_id: parentId,
        is_balasan_tanggapan: false
      });
      toast.success('Balasan ditambahkan');
      setReplyText('');
      setReplyTo(null);
      fetchDetail();
    } catch (error) {
      toast.error('Gagal menambah balasan');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (confirm('Apakah Anda yakin ingin menghapus komentar ini?')) {
      try {
        await api.delete(`/comments/${commentId}`);
        toast.success('Komentar berhasil dihapus');
        fetchDetail();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Gagal menghapus komentar');
      }
    }
  };

  const handleEditComment = async (commentId) => {
    if (!editCommentText.trim()) {
      toast.error('Komentar tidak boleh kosong');
      return;
    }
    try {
      await api.put(`/comments/${commentId}`, { comment: editCommentText });
      toast.success('Komentar berhasil diupdate');
      setEditingComment(null);
      setEditCommentText('');
      fetchDetail();
    } catch (error) {
      toast.error('Gagal mengupdate komentar');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const getStatusBadge = (status) => {
    const map = {
      pending: { label: 'Pending', class: 'bg-yellow-100 text-yellow-800', icon: '⏳' },
      diproses: { label: 'Diproses', class: 'bg-blue-100 text-blue-800', icon: '🔄' },
      selesai: { label: 'Selesai', class: 'bg-green-100 text-green-800', icon: '✅' },
      approved: { label: 'Selesai', class: 'bg-green-100 text-green-800', icon: '✅' },
      ditolak: { label: 'Ditolak', class: 'bg-red-100 text-red-800', icon: '❌' }
    };
    return map[status] || map.pending;
  };

  const CommentItem = ({ comment, level = 0 }) => {
    const [showReply, setShowReply] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editText, setEditText] = useState(comment.comment);
    
    const canDelete = user && (user.role === 'super_admin' || user.role === 'admin' || user.id === comment.user_id);
    const canEdit = user && user.id === comment.user_id;
    const isAdmin = comment.user_role === 'admin' || comment.user_role === 'super_admin';
    
    const handleLocalEdit = async () => {
      if (!editText.trim()) {
        toast.error('Komentar tidak boleh kosong');
        return;
      }
      try {
        await api.put(`/comments/${comment.id}`, { comment: editText });
        toast.success('Komentar berhasil diupdate');
        setIsEditing(false);
        fetchDetail();
      } catch (error) {
        toast.error('Gagal mengupdate komentar');
      }
    };
    
    return (
      <div className={`ml-${Math.min(level * 4, 8)} mt-3`}>
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium text-gray-800">{comment.user_name}</span>
              {isAdmin && (
                <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">Admin</span>
              )}
              <span className="text-xs text-gray-400">{formatDate(comment.created_at)}</span>
            </div>
            {canDelete && (
              <button onClick={() => handleDeleteComment(comment.id)} className="text-red-400 hover:text-red-600 text-xs">
                Hapus
              </button>
            )}
          </div>
          
          {isEditing ? (
            <div className="mt-2">
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm"
                rows={2}
              />
              <div className="flex gap-2 mt-2">
                <button onClick={handleLocalEdit} className="bg-green-500 text-white px-3 py-1 rounded text-xs">Simpan</button>
                <button onClick={() => setIsEditing(false)} className="bg-gray-500 text-white px-3 py-1 rounded text-xs">Batal</button>
              </div>
            </div>
          ) : (
            <p className="text-gray-700 mt-2 text-sm">{comment.comment}</p>
          )}
          
          {!isEditing && (
            <div className="flex gap-3 mt-2">
              <button onClick={() => setShowReply(!showReply)} className="text-xs text-blue-500 hover:text-blue-700">
                {showReply ? 'Batal' : 'Balas'}
              </button>
              {canEdit && (
                <button onClick={() => setIsEditing(true)} className="text-xs text-gray-500 hover:text-gray-700">
                  Edit
                </button>
              )}
            </div>
          )}
        </div>
        
        {showReply && (
          <div className="mt-2 ml-4 flex gap-2">
            <input
              type="text"
              value={replyTo === comment.id ? replyText : ''}
              onChange={(e) => { setReplyTo(comment.id); setReplyText(e.target.value); }}
              placeholder="Tulis balasan..."
              className="flex-1 border rounded-lg px-3 py-2 text-sm"
            />
            <button onClick={() => handleReply(comment.id)} className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm">Kirim</button>
          </div>
        )}
        
        {comment.replies && comment.replies.map(reply => (
          <CommentItem key={reply.id} comment={reply} level={level + 1} />
        ))}
      </div>
    );
  };

  if (loading) {
    return <div className="flex justify-center items-center min-h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;
  }

  if (!laporan) return null;

  const status = getStatusBadge(laporan.status);
  const imageUrl = getImageUrl(laporan.image_url);

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <button onClick={() => router.back()} className="text-blue-600 hover:text-blue-800 mb-4">← Kembali</button>
        
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          {/* Header Laporan */}
          <div className="p-6 border-b bg-gradient-to-r from-blue-50 to-white">
            <div className="flex justify-between items-start mb-3 flex-wrap gap-2">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800">{laporan.title}</h1>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${status.class}`}>{status.icon} {status.label}</span>
            </div>
            <div className="space-y-1 text-sm text-gray-500">
              <p>📍 {laporan.lokasi || 'Lokasi tidak disebutkan'}</p>
              <p>👤 Dilaporkan oleh: <span className="font-medium">{laporan.user_name}</span></p>
              <p>📅 Tanggal: {formatDate(laporan.created_at)}</p>
              {laporan.category_name && <p>📁 Kategori: <span className="bg-gray-100 px-2 py-0.5 rounded-full text-xs">{laporan.category_name}</span></p>}
            </div>
          </div>

          {/* Foto Bukti */}
          {imageUrl && (
            <div className="p-6 border-b">
              <h3 className="font-semibold mb-3">📸 Foto Bukti</h3>
              <img src={imageUrl} alt={laporan.title} className="max-h-96 rounded-lg cursor-pointer hover:opacity-90" onClick={() => setSelectedImage(imageUrl)} />
            </div>
          )}

          {/* Deskripsi Laporan */}
          <div className="p-6 border-b">
            <h3 className="font-semibold mb-3">📝 Deskripsi Laporan</h3>
            <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{laporan.description}</p>
          </div>

          {/* Tombol Chat */}
          <div className="p-6 border-b bg-green-50">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-green-800">💬 Diskusi via Chat</h3>
                <p className="text-sm text-green-600 mt-1">Diskusikan laporan ini langsung dengan petugas</p>
              </div>
              <Link href={`/chat`} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition flex items-center gap-2">
                <span>💬</span> Buka Chat
              </Link>
            </div>
          </div>

          {/* KOMENTAR WARGA */}
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <div className="text-xl">💬</div>
                <h3 className="font-semibold text-lg">Komentar Warga</h3>
              </div>
              <span className="text-sm text-gray-400">{comments.length} komentar</span>
            </div>
            
            <form onSubmit={handleComment} className="mb-6">
              <textarea 
                value={newComment} 
                onChange={(e) => setNewComment(e.target.value)} 
                placeholder="Tulis komentar Anda sebagai warga..." 
                className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" 
                rows={3} 
              />
              <button type="submit" className="mt-2 bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700">
                Kirim Komentar
              </button>
            </form>
            
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              {comments.length > 0 ? 
                comments.map(comment => (
                  <CommentItem key={comment.id} comment={comment} />
                )) : (
                  <div className="text-center text-gray-400 py-8">
                    <div className="text-4xl mb-2">💬</div>
                    <p>Belum ada komentar dari warga</p>
                    <p className="text-sm">Jadilah yang pertama memberikan komentar!</p>
                  </div>
                )
              }
            </div>
          </div>
        </div>
      </div>
      
      {selectedImage && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50" onClick={() => setSelectedImage(null)}>
          <img src={selectedImage} alt="Preview" className="max-w-full max-h-full rounded-lg" />
        </div>
      )}
    </div>
  );
}