import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  Dimensions,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { laporanAPI } from '../../services/api';
import { getImageUrl } from '../../services/api';
import { Colors } from '../../constants/colors';
import { Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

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
  created_at: string;
}

// Status style map
const statusStyleMap: Record<string, { label: string; bg: string; text: string; dot: string }> = {
  pending: { label: 'Menunggu', bg: '#FEF3C7', text: '#D97706', dot: '#F59E0B' },
  diproses: { label: 'Diproses', bg: '#DBEAFE', text: '#2563EB', dot: '#3B82F6' },
  selesai: { label: 'Selesai', bg: '#D1FAE5', text: '#059669', dot: '#10B981' },
  approved: { label: 'Selesai', bg: '#D1FAE5', text: '#059669', dot: '#10B981' },
  ditolak: { label: 'Ditolak', bg: '#FEE2E2', text: '#DC2626', dot: '#EF4444' },
  rejected: { label: 'Ditolak', bg: '#FEE2E2', text: '#DC2626', dot: '#EF4444' },
};

const getStatusStyle = (status: string) => {
  return statusStyleMap[status] || statusStyleMap.pending;
};

export default function ExploreScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [allLaporan, setAllLaporan] = useState<Laporan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const response = await laporanAPI.getAll();
      setAllLaporan(response.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const goToDetail = (id: number) => {
    router.push(`/laporan/${id}`);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const targetDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const diffDays = Math.floor((today.getTime() - targetDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Hari ini';
    if (diffDays === 1) return 'Kemarin';
    if (diffDays < 7) return `${diffDays} hari lalu`;
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const renderCard = ({ item }: { item: Laporan }) => {
    const statusStyle = getStatusStyle(item.status);
    const imageUrl = getImageUrl(item.image_url);
    const isOwner = item.user_id === user?.id;

    return (
      <TouchableOpacity
        key={item.id}
        style={styles.card}
        onPress={() => goToDetail(item.id)}
        activeOpacity={0.9}
      >
        <View style={styles.cardImageWrapper}>
          {imageUrl ? (
            <>
              <Image source={{ uri: imageUrl }} style={styles.cardImage} resizeMode="cover" />
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.6)']}
                style={styles.cardImageGradient}
              />
            </>
          ) : (
            <View style={styles.cardImagePlaceholder}>
              <Text style={styles.cardImagePlaceholderText}>📷</Text>
            </View>
          )}
          
          <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
            <View style={[styles.statusDot, { backgroundColor: statusStyle.dot }]} />
            <Text style={[styles.statusText, { color: statusStyle.text }]}>{statusStyle.label}</Text>
          </View>
          
          {isOwner && (
            <View style={styles.ownerBadge}>
              <Text style={styles.ownerText}>Laporan Saya</Text>
            </View>
          )}
        </View>

        <View style={styles.cardBody}>
          <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
          
          <View style={styles.cardMeta}>
            <View style={styles.userInfo}>
              <View style={styles.userAvatar}>
                <Text style={styles.userAvatarText}>{item.user_name?.charAt(0)?.toUpperCase() || '?'}</Text>
              </View>
              <Text style={styles.userName} numberOfLines={1}>{item.user_name}</Text>
            </View>
            <View style={styles.dateChip}>
              <Text style={styles.dateChipText}>📅 {formatDate(item.created_at)}</Text>
            </View>
          </View>

          <View style={styles.tags}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>📍 {item.lokasi || 'Tidak disebutkan'}</Text>
            </View>
            {item.category_name && (
              <View style={[styles.tag, styles.tagCategory]}>
                <Text style={styles.tagText}>📁 {item.category_name}</Text>
              </View>
            )}
          </View>

          <Text style={styles.description} numberOfLines={2}>{item.description}</Text>

          <View style={styles.cardFooter}>
            <View style={styles.footerLeft}>
              <Text style={styles.footerIcon}>💬</Text>
              <Text style={styles.footerText}>Lihat Detail</Text>
            </View>
            <View style={styles.arrowCircle}>
              <Text style={styles.arrowIcon}>→</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const totalLaporan = allLaporan.length;
  const selesaiCount = allLaporan.filter(l => l.status === 'selesai' || l.status === 'approved').length;
  const diprosesCount = allLaporan.filter(l => l.status === 'diproses').length;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1E293B" />

      <FlatList
        data={allLaporan}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderCard}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <>
            {/* Header Banner - ikut scroll dan tanpa cekungan */}
            <LinearGradient colors={['#1E293B', '#0F172A']} style={styles.header}>
              <Text style={styles.headerBadge}>🌍 EXPLORE</Text>
              <Text style={styles.headerTitle}>Laporan Publik</Text>
              <Text style={styles.headerDesc}>Lihat laporan dari seluruh warga masyarakat</Text>
              
              {/* Stat Box */}
              <View style={styles.statBox}>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{totalLaporan}</Text>
                  <Text style={styles.statLabel}>Total Laporan</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{selesaiCount}</Text>
                  <Text style={styles.statLabel}>Selesai</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{diprosesCount}</Text>
                  <Text style={styles.statLabel}>Diproses</Text>
                </View>
              </View>
            </LinearGradient>
          </>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIconBox}>
              <Text style={styles.emptyIcon}>📭</Text>
            </View>
            <Text style={styles.emptyTitle}>Belum Ada Laporan</Text>
            <Text style={styles.emptyText}>Belum ada laporan dari warga lain. Coba lagi nanti.</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F8FAFC' 
  },
  center: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: '#F8FAFC' 
  },
  
  // Header - tanpa cekungan (border radius kecil)
  header: { 
    paddingHorizontal: 20, 
    paddingTop: 16, 
    paddingBottom: 24,
    marginBottom: 8,
    borderRadius: 0,
  },
  headerBadge: { 
    fontSize: 12, 
    fontWeight: '600', 
    color: 'rgba(255,255,255,0.6)', 
    letterSpacing: 1, 
    marginBottom: 6 
  },
  headerTitle: { 
    fontSize: 26, 
    fontWeight: 'bold', 
    color: '#FFFFFF', 
    marginBottom: 6 
  },
  headerDesc: { 
    fontSize: 13, 
    color: 'rgba(255,255,255,0.7)', 
    lineHeight: 18, 
    marginBottom: 20 
  },
  
  // Stat Box
  statBox: { 
    flexDirection: 'row', 
    backgroundColor: 'rgba(255,255,255,0.1)', 
    borderRadius: 16, 
    padding: 14 
  },
  statItem: { 
    flex: 1, 
    alignItems: 'center' 
  },
  statNumber: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#FFFFFF', 
    marginBottom: 4 
  },
  statLabel: { 
    fontSize: 10, 
    color: 'rgba(255,255,255,0.6)' 
  },
  statDivider: { 
    width: 1, 
    height: 25, 
    backgroundColor: 'rgba(255,255,255,0.2)', 
    alignSelf: 'center' 
  },
  
  // List
  listContent: { 
    paddingBottom: 80 
  },
  
  // Card
  card: { 
    backgroundColor: '#FFFFFF', 
    borderRadius: 20, 
    marginHorizontal: 16,
    marginBottom: 16, 
    overflow: 'hidden', 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.05, 
    shadowRadius: 8, 
    elevation: 3 
  },
  
  cardImageWrapper: { 
    position: 'relative', 
    height: 170 
  },
  cardImage: { 
    width: '100%', 
    height: '100%' 
  },
  cardImageGradient: { 
    position: 'absolute', 
    bottom: 0, 
    left: 0, 
    right: 0, 
    height: 70 
  },
  cardImagePlaceholder: { 
    width: '100%', 
    height: '100%', 
    backgroundColor: '#E2E8F0', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  cardImagePlaceholderText: { 
    fontSize: 40 
  },
  
  statusBadge: { 
    position: 'absolute', 
    top: 12, 
    left: 12, 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 6, 
    paddingHorizontal: 10, 
    paddingVertical: 4, 
    borderRadius: 20 
  },
  statusDot: { 
    width: 8, 
    height: 8, 
    borderRadius: 4 
  },
  statusText: { 
    fontSize: 10, 
    fontWeight: '600' 
  },
  
  ownerBadge: { 
    position: 'absolute', 
    top: 12, 
    right: 12, 
    backgroundColor: 'rgba(0,0,0,0.6)', 
    paddingHorizontal: 10, 
    paddingVertical: 4, 
    borderRadius: 20 
  },
  ownerText: { 
    fontSize: 10, 
    color: '#FFFFFF', 
    fontWeight: '500' 
  },
  
  cardBody: { 
    padding: 14 
  },
  cardTitle: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    color: '#0F172A', 
    marginBottom: 10 
  },
  
  cardMeta: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 10, 
    flexWrap: 'wrap', 
    gap: 6 
  },
  userInfo: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 6 
  },
  userAvatar: { 
    width: 24, 
    height: 24, 
    borderRadius: 12, 
    backgroundColor: '#E0E7FF', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  userAvatarText: { 
    fontSize: 11, 
    fontWeight: '600', 
    color: Colors.primary 
  },
  userName: { 
    fontSize: 12, 
    fontWeight: '500', 
    color: '#475569' 
  },
  dateChip: { 
    backgroundColor: '#F1F5F9', 
    paddingHorizontal: 8, 
    paddingVertical: 3, 
    borderRadius: 12 
  },
  dateChipText: { 
    fontSize: 9, 
    color: '#64748B' 
  },
  
  tags: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    gap: 6, 
    marginBottom: 10 
  },
  tag: { 
    backgroundColor: '#F1F5F9', 
    paddingHorizontal: 10, 
    paddingVertical: 4, 
    borderRadius: 14 
  },
  tagCategory: { 
    backgroundColor: '#E0E7FF' 
  },
  tagText: { 
    fontSize: 10, 
    color: '#475569' 
  },
  
  description: { 
    fontSize: 12, 
    color: '#475569', 
    lineHeight: 17, 
    marginBottom: 14 
  },
  
  cardFooter: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    borderTopWidth: 1, 
    borderTopColor: '#F1F5F9', 
    paddingTop: 10 
  },
  footerLeft: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 5 
  },
  footerIcon: { 
    fontSize: 12 
  },
  footerText: { 
    fontSize: 11, 
    fontWeight: '500', 
    color: Colors.primary 
  },
  arrowCircle: { 
    width: 26, 
    height: 26, 
    borderRadius: 13, 
    backgroundColor: '#F1F5F9', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  arrowIcon: { 
    fontSize: 12, 
    color: Colors.primary 
  },
  
  // Empty State
  emptyState: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 40,
    marginTop: 50
  },
  emptyIconBox: { 
    width: 80, 
    height: 80, 
    borderRadius: 40, 
    backgroundColor: '#F1F5F9', 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 20 
  },
  emptyIcon: { 
    fontSize: 40 
  },
  emptyTitle: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    color: '#0F172A', 
    marginBottom: 6, 
    textAlign: 'center' 
  },
  emptyText: { 
    fontSize: 13, 
    color: '#64748B', 
    textAlign: 'center', 
    lineHeight: 18 
  },
});