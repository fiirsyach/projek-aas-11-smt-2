import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { laporanAPI, commentAPI, getImageUrl as getImageUrlFromApi, testImageUrl } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import { Colors } from '../../constants/colors';

interface Comment {
  id: number;
  user_name: string;
  user_role: string;
  comment: string;
  created_at: string;
  parent_id: number | null;
  replies?: Comment[];
}

interface Laporan {
  id: number;
  title: string;
  description: string;
  lokasi: string;
  status: string;
  image_url: string | null;
  user_name: string;
  user_id: number;
  category_name: string | null;
  tanggapan: string | null;
  created_at: string;
}

export default function DetailLaporanScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const [laporan, setLaporan] = useState<Laporan | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(true);
  const [imageValid, setImageValid] = useState<boolean | null>(null);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    setLoading(true);
    try {
      const response = await laporanAPI.getById(Number(id));
      setLaporan(response.data);

      console.log('📦 RESPONSE:', response.data);
      console.log('📷 IMAGE_URL:', response.data.image_url);
      console.log(
        '📷 FINAL_URL:',
        getImageUrlFromApi(response.data.image_url)
      );
      
      // CEK VALIDITAS GAMBAR
      if (response.data.image_url) {
        const url = getImageUrlFromApi(response.data.image_url);
        if (url) {
          const isValid = await testImageUrl(url);
          setImageValid(isValid);
          console.log(`🖼️ Image valid: ${isValid} - URL: ${url}`);
        }
      }
      
      const commentsRes = await commentAPI.getByLaporan(Number(id));
      setComments(commentsRes.data);
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'Gagal memuat detail laporan');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleComment = async () => {
    if (!newComment.trim()) {
      Alert.alert('Error', 'Komentar tidak boleh kosong');
      return;
    }
    try {
      await commentAPI.create({
        laporan_id: Number(id),
        comment: newComment,
      });
      setNewComment('');
      fetchDetail();
    } catch (error) {
      Alert.alert('Error', 'Gagal menambah komentar');
    }
  };

  const handleReply = async (parentId: number) => {
    if (!replyText.trim()) {
      Alert.alert('Error', 'Balasan tidak boleh kosong');
      return;
    }
    try {
      await commentAPI.create({
        laporan_id: Number(id),
        comment: replyText,
        parent_id: parentId,
      });
      setReplyText('');
      setReplyTo(null);
      fetchDetail();
    } catch (error) {
      Alert.alert('Error', 'Gagal menambah balasan');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; color: string }> = {
      pending: { label: 'Pending', color: '#f59e0b' },
      diproses: { label: 'Diproses', color: '#3b82f6' },
      selesai: { label: 'Selesai', color: '#10b981' },
      approved: { label: 'Selesai', color: '#10b981' },
      ditolak: { label: 'Ditolak', color: '#ef4444' },
      rejected: { label: 'Ditolak', color: '#ef4444' },
    };
    return statusMap[status] || statusMap.pending;
  };

  // FUNGSI UNTUK MENDAPATKAN URL GAMBAR (menggunakan IP lokal)

  const status = getStatusBadge(laporan?.status || 'pending');
  const imageUrl = laporan?.image_url
  ? getImageUrlFromApi(laporan.image_url)
  : null;

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!laporan) return null;

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{laporan.title}</Text>
          <View style={[styles.statusBadge, { backgroundColor: status.color + '20' }]}>
            <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
          </View>
        </View>
        <Text style={styles.location}>📍 {laporan.lokasi || 'Lokasi tidak disebutkan'}</Text>
        <Text style={styles.userInfo}>👤 {laporan.user_name}</Text>
        <Text style={styles.date}>📅 {formatDate(laporan.created_at)}</Text>
        {laporan.category_name && (
          <Text style={styles.category}>📁 {laporan.category_name}</Text>
        )}
      </View>

      {/* SECTION GAMBAR YANG DIPERBAIKI */}
      {imageUrl ? (
        <View style={styles.imageContainer}>
          <Image 
            source={{ uri: imageUrl }} 
            style={styles.image}
            resizeMode="contain"
            onLoadStart={() => console.log('🖼️ Loading image started:', imageUrl)}
            onLoadEnd={() => {
              console.log('🖼️ Image loaded successfully');
              setImageError(false);
            }}
            onError={(e) => {
              console.error('❌ Image load error:', e.nativeEvent.error);
              console.error('❌ Failed URL:', imageUrl);
              setImageError(true);
            }}
          />
          {imageError && (
            <View style={styles.imageErrorBox}>
              <Text style={styles.imageErrorTitle}>⚠️ Gambar Tidak Dapat Dimuat</Text>
              <Text style={styles.imageErrorText}>URL: {imageUrl}</Text>
              <Text style={styles.imageErrorHint}>
                Pastikan:
                {'\n'}1. Backend berjalan di {imageUrl.split('/uploads')[0]}
                {'\n'}2. File gambar ada di folder uploads
                {'\n'}3. HP dan komputer dalam jaringan yang sama
              </Text>
            </View>
          )}
        </View>
      ) : (
        <View style={styles.noImageContainer}>
          <Text style={styles.noImageText}>📷 Tidak ada foto bukti</Text>
        </View>
      )}

      {/* Deskripsi */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📝 Deskripsi Laporan</Text>
        <Text style={styles.description}>{laporan.description}</Text>
      </View>

      {/* Tanggapan Admin */}
      {laporan.tanggapan && (
        <View style={[styles.section, styles.tanggapanContainer]}>
          <Text style={styles.sectionTitle}>📌 Tanggapan Petugas</Text>
          <Text style={styles.tanggapanText}>{laporan.tanggapan}</Text>
        </View>
      )}

      {/* Komentar */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>💬 Komentar</Text>

        <View style={styles.commentForm}>
          <TextInput
            style={styles.commentInput}
            placeholder="Tulis komentar..."
            value={newComment}
            onChangeText={setNewComment}
            multiline
          />
          <TouchableOpacity style={styles.submitButton} onPress={handleComment}>
            <Text style={styles.submitButtonText}>Kirim</Text>
          </TouchableOpacity>
        </View>

        {comments.length === 0 ? (
          <Text style={styles.noComments}>Belum ada komentar</Text>
        ) : (
          comments.map((comment) => (
            <View key={comment.id} style={styles.commentContainer}>
              <View style={styles.commentHeader}>
                <Text style={styles.commentUserName}>{comment.user_name}</Text>
                {comment.user_role === 'admin' && (
                  <Text style={styles.adminBadge}>Admin</Text>
                )}
                <Text style={styles.commentDate}>
                  {formatDate(comment.created_at)}
                </Text>
              </View>
              <Text style={styles.commentText}>{comment.comment}</Text>
              <TouchableOpacity onPress={() => setReplyTo(comment.id)}>
                <Text style={styles.replyButton}>Balas</Text>
              </TouchableOpacity>
              
              {replyTo === comment.id && (
                <View style={styles.replyContainer}>
                  <TextInput
                    style={styles.replyInput}
                    placeholder="Tulis balasan..."
                    value={replyText}
                    onChangeText={setReplyText}
                  />
                  <TouchableOpacity
                    style={styles.replySubmit}
                    onPress={() => handleReply(comment.id)}
                  >
                    <Text style={styles.replySubmitText}>Kirim</Text>
                  </TouchableOpacity>
                </View>
              )}
              
              {comment.replies?.map((reply) => (
                <View key={reply.id} style={styles.replyCommentContainer}>
                  <Text style={styles.replyUserName}>{reply.user_name}</Text>
                  <Text style={styles.replyCommentText}>{reply.comment}</Text>
                  <Text style={styles.replyDate}>
                    {formatDate(reply.created_at)}
                  </Text>
                </View>
              ))}
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.lightGray },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { backgroundColor: Colors.white, padding: 16, marginBottom: 8 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap' },
  title: { fontSize: 18, fontWeight: 'bold', flex: 1, marginRight: 8 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusText: { fontSize: 12, fontWeight: '600' },
  location: { fontSize: 14, color: Colors.gray, marginTop: 4 },
  userInfo: { fontSize: 13, color: Colors.gray, marginTop: 4 },
  date: { fontSize: 12, color: Colors.gray, marginTop: 2 },
  category: { fontSize: 12, marginTop: 4, backgroundColor: Colors.lightGray, alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 },
  
  imageContainer: { backgroundColor: '#000', padding: 8, marginBottom: 8, alignItems: 'center' },
  image: { width: '100%', height: 280, borderRadius: 20},
  imageErrorBox: { backgroundColor: '#fee2e2', padding: 12, borderRadius: 8, marginTop: 8, width: '100%' },
  imageErrorTitle: { color: '#dc2626', fontWeight: 'bold', marginBottom: 4, textAlign: 'center' },
  imageErrorText: { color: '#dc2626', fontSize: 11, marginBottom: 4, textAlign: 'center' },
  imageErrorHint: { color: '#6b7280', fontSize: 10, textAlign: 'center' },
  noImageContainer: { backgroundColor: Colors.lightGray, padding: 40, alignItems: 'center', marginBottom: 8 },
  noImageText: { color: Colors.gray },
  
  section: { backgroundColor: '#fff', marginHorizontal: 12, marginBottom: 12, padding: 18, borderRadius: 20,},
  tanggapanContainer: { backgroundColor: '#dbeafe' },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  description: { fontSize: 14, color: Colors.black, lineHeight: 20 },
  tanggapanText: { fontSize: 14, color: Colors.black, lineHeight: 20 },
  
  commentForm: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  commentInput: { flex: 1, borderWidth: 1, borderColor: Colors.gray + '80', borderRadius: 8, padding: 10, backgroundColor: Colors.white, minHeight: 60 },
  submitButton: { backgroundColor: Colors.primary, paddingHorizontal: 16, justifyContent: 'center', borderRadius: 8 },
  submitButtonText: { color: Colors.white, fontWeight: '600' },
  
  commentContainer: { backgroundColor: '#F8FAFC', padding: 14, borderRadius: 16, marginBottom: 12},
  commentHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' },
  commentUserName: { fontSize: 13, fontWeight: '600' },
  adminBadge: { fontSize: 10, backgroundColor: Colors.primary + '20', color: Colors.primary, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10 },
  commentDate: { fontSize: 10, color: Colors.gray },
  commentText: { fontSize: 13, color: Colors.black, marginBottom: 6 },
  replyButton: { fontSize: 11, color: Colors.primary, marginTop: 4 },
  
  replyContainer: { flexDirection: 'row', gap: 8, marginTop: 8 },
  replyInput: { flex: 1, borderWidth: 1, borderColor: Colors.gray + '80', borderRadius: 8, padding: 8, backgroundColor: Colors.white, fontSize: 12 },
  replySubmit: { backgroundColor: Colors.primary, paddingHorizontal: 12, justifyContent: 'center', borderRadius: 8 },
  replySubmitText: { color: Colors.white, fontSize: 12 },
  
  replyCommentContainer: { marginLeft: 16, marginTop: 8, paddingLeft: 12, borderLeftWidth: 2, borderLeftColor: Colors.gray + '40' },
  replyUserName: { fontSize: 12, fontWeight: '600', marginBottom: 4 },
  replyCommentText: { fontSize: 12, color: Colors.black },
  replyDate: { fontSize: 10, color: Colors.gray, marginTop: 4 },
  
  noComments: { textAlign: 'center', color: Colors.gray, padding: 20 },
});