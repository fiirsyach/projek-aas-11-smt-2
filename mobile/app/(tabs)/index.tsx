import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  StatusBar,
  Dimensions,
} from 'react-native';
import { ActivityIndicator } from 'react-native-paper';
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

const statusStyleMap: Record<string, { label: string; bg: string; text: string; border: string }> = {
  pending: { label: 'Menunggu', bg: '#FEF3C7', text: '#D97706', border: '#FDE68A' },
  diproses: { label: 'Diproses', bg: '#EFF6FF', text: '#2563EB', border: '#BFDBFE' },
  selesai: { label: 'Selesai', bg: '#ECFDF5', text: '#059669', border: '#A7F3D0' },
  approved: { label: 'Selesai', bg: '#ECFDF5', text: '#059669', border: '#A7F3D0' },
  ditolak: { label: 'Ditolak', bg: '#FEF2F2', text: '#DC2626', border: '#FECACA' },
  rejected: { label: 'Ditolak', bg: '#FEF2F2', text: '#DC2626', border: '#FECACA' },
};

const getStatusStyle = (status: string) => {
  return statusStyleMap[status] || statusStyleMap.pending;
};

export default function UserDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [myLaporan, setMyLaporan] = useState<Laporan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    if (!user) return;
    try {
      const response = await laporanAPI.getAll({ user_id: user.id });
      setMyLaporan(response.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (user) fetchData();
    }, [user])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  // ✅ PERBAIKAN: Format tanggal yang benar
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    
    // Reset time to 00:00:00 for accurate day comparison
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const targetDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    
    const diffTime = today.getTime() - targetDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Hari ini';
    if (diffDays === 1) return 'Kemarin';
    if (diffDays < 7) return `${diffDays} hari lalu`;
    
    // Format tanggal lengkap
    return date.toLocaleDateString('id-ID', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    });
  };

  const stats = {
    total: myLaporan.length,
    pending: myLaporan.filter((l) => l.status === 'pending').length,
    diproses: myLaporan.filter((l) => l.status === 'diproses').length,
    selesai: myLaporan.filter((l) => l.status === 'selesai' || l.status === 'approved').length,
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!user) return null;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      showsVerticalScrollIndicator={false}
    >
      <StatusBar barStyle="light-content" backgroundColor="#1E1B2E" />

      {/* Banner */}
      <LinearGradient
        colors={['#1E1B2E', '#2D2A4A', '#4C3B7D']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.banner}
      >
        <View style={styles.bannerContent}>
          <View>
            <Text style={styles.bannerGreeting}>Selamat pagi,</Text>
            <Text style={styles.bannerName}>{user?.name?.split(' ')[0] || 'User'}</Text>
            <Text style={styles.bannerSubtitle}>Pantau laporanmu dengan mudah</Text>
          </View>
          <LinearGradient
            colors={['#FF6B6B', '#FF8E53']}
            style={styles.bannerAvatar}
          >
            <Text style={styles.bannerAvatarText}>
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </Text>
          </LinearGradient>
        </View>
      </LinearGradient>

      {/* Statistik Ringkasan */}
      <View style={styles.statsWrapper}>
        <View style={styles.statsRow}>
          <LinearGradient
            colors={['#667EEA', '#764BA2']}
            style={styles.statCardLarge}
          >
            <Text style={styles.statCardLargeNumber}>{stats.total}</Text>
            <Text style={styles.statCardLargeLabel}>Total Laporan</Text>
            <View style={styles.statCardLargeIcon}>
              <Text style={styles.statCardLargeIconText}>📋</Text>
            </View>
          </LinearGradient>
          
          <View style={styles.statsGrid}>
            <LinearGradient
              colors={['#FEF3C7', '#FDE68A']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.statCardSmall, styles.statCardPending]}
            >
              <Text style={styles.statCardSmallIcon}>⏳</Text>
              <Text style={styles.statCardSmallNumber}>{stats.pending}</Text>
              <Text style={styles.statCardSmallLabel}>Menunggu</Text>
            </LinearGradient>
            
            <LinearGradient
              colors={['#DBEAFE', '#BFDBFE']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.statCardSmall, styles.statCardDiproses]}
            >
              <Text style={styles.statCardSmallIcon}>🔄</Text>
              <Text style={styles.statCardSmallNumber}>{stats.diproses}</Text>
              <Text style={styles.statCardSmallLabel}>Diproses</Text>
            </LinearGradient>
            
            <LinearGradient
              colors={['#D1FAE5', '#A7F3D0']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.statCardSmall, styles.statCardSelesai]}
            >
              <Text style={styles.statCardSmallIcon}>✅</Text>
              <Text style={styles.statCardSmallNumber}>{stats.selesai}</Text>
              <Text style={styles.statCardSmallLabel}>Selesai</Text>
            </LinearGradient>
          </View>
        </View>
      </View>

      {/* Tombol Buat Laporan */}
      <TouchableOpacity
        style={styles.buatButton}
        onPress={() => router.push('/laporan-baru')}
        activeOpacity={0.9}
      >
        <LinearGradient
          colors={['#F093FB', '#F5576C']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.buatButtonGradient}
        >
          <Text style={styles.buatButtonIcon}>+</Text>
          <Text style={styles.buatButtonText}>Buat Laporan Baru</Text>
          <View style={styles.buatButtonGlow} />
        </LinearGradient>
      </TouchableOpacity>

      {/* Laporan Saya Section */}
      <View style={styles.laporanSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>📋 Laporan Terkini</Text>
          <View style={styles.sectionCount}>
            <Text style={styles.sectionCountText}>{myLaporan.length} Laporan</Text>
          </View>
        </View>
        
        {myLaporan.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconBox}>
              <Text style={styles.emptyIcon}>📭</Text>
            </View>
            <Text style={styles.emptyTitle}>Belum Ada Laporan</Text>
            <Text style={styles.emptyText}>Mulai dengan membuat laporan pertamamu</Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => router.push('/laporan-baru')}
            >
              <LinearGradient
                colors={[Colors.primary, '#1D4ED8']}
                style={styles.emptyButtonGradient}
              >
                <Text style={styles.emptyButtonText}>+ Buat Laporan Sekarang</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        ) : (
          myLaporan.map((laporan, index) => {
            const status = getStatusStyle(laporan.status);
            const imageUrl = getImageUrl(laporan.image_url);
            
            return (
              <TouchableOpacity
                key={laporan.id}
                style={[styles.laporanCard, index === myLaporan.length - 1 && styles.lastCard]}
                onPress={() => router.push(`/laporan/${laporan.id}`)}
                activeOpacity={0.95}
              >
                {imageUrl && (
                  <Image source={{ uri: imageUrl }} style={styles.laporanImage} />
                )}
                <View style={styles.laporanContent}>
                  <View style={styles.laporanHeader}>
                    <Text style={styles.laporanTitle} numberOfLines={1}>
                      {laporan.title}
                    </Text>
                    <View style={[styles.laporanStatus, { backgroundColor: status.bg, borderColor: status.border }]}>
                      <Text style={[styles.laporanStatusText, { color: status.text }]}>
                        {status.label}
                      </Text>
                    </View>
                  </View>
                  
                  <View style={styles.laporanInfo}>
                    <View style={styles.laporanInfoIcon}>
                      <Text style={styles.laporanInfoIconText}>📍</Text>
                      <Text style={styles.laporanInfoText} numberOfLines={1}>
                        {laporan.lokasi || 'Tidak disebutkan'}
                      </Text>
                    </View>
                    {laporan.category_name && (
                      <View style={styles.laporanInfoIcon}>
                        <Text style={styles.laporanInfoIconText}>📁</Text>
                        <Text style={styles.laporanInfoText} numberOfLines={1}>
                          {laporan.category_name}
                        </Text>
                      </View>
                    )}
                  </View>
                  
                  <Text style={styles.laporanDesc} numberOfLines={2}>
                    {laporan.description}
                  </Text>
                  
                  <View style={styles.laporanFooter}>
                    <View style={styles.laporanDate}>
                      <Text style={styles.laporanDateIcon}>📅</Text>
                      <Text style={styles.laporanDateText}>{formatDate(laporan.created_at)}</Text>
                    </View>
                    <View style={styles.laporanArrow}>
                      <Text style={styles.laporanArrowText}>→</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </View>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  
  banner: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 20,
    paddingTop: 24,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderRadius: 16,
  },
  bannerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bannerGreeting: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 4,
  },
  bannerName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  bannerSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
  },
  bannerAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  bannerAvatarText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  
  statsWrapper: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  statsRow: {
    gap: 16,
  },
  statCardLarge: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    borderRadius: 20,
    shadowColor: '#667EEA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  statCardLargeNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statCardLargeLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
  },
  statCardLargeIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statCardLargeIconText: {
    fontSize: 22,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  statCardSmall: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statCardPending: {
    backgroundColor: '#FEF3C7',
  },
  statCardDiproses: {
    backgroundColor: '#DBEAFE',
  },
  statCardSelesai: {
    backgroundColor: '#D1FAE5',
  },
  statCardSmallIcon: {
    fontSize: 18,
    marginBottom: 4,
  },
  statCardSmallNumber: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  statCardSmallLabel: {
    fontSize: 10,
    color: '#475569',
    marginTop: 2,
  },
  
  buatButton: {
    marginHorizontal: 16,
    marginBottom: 28,
    borderRadius: 40,
    overflow: 'hidden',
    shadowColor: '#F5576C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  buatButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
    position: 'relative',
  },
  buatButtonIcon: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  buatButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 15,
    letterSpacing: 0.5,
  },
  buatButtonGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 40,
  },
  
  laporanSection: {
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E293B',
  },
  sectionCount: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 16,
  },
  sectionCountText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  
  laporanCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  lastCard: {
    marginBottom: 0,
  },
  laporanImage: {
    width: '100%',
    height: 170,
  },
  laporanContent: {
    padding: 14,
  },
  laporanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  laporanTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
    flex: 1,
    marginRight: 10,
  },
  laporanStatus: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    borderWidth: 1,
  },
  laporanStatusText: {
    fontSize: 10,
    fontWeight: '600',
  },
  laporanInfo: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 8,
  },
  laporanInfoIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  laporanInfoIconText: {
    fontSize: 11,
  },
  laporanInfoText: {
    fontSize: 11,
    color: '#64748B',
  },
  laporanDesc: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 12,
  },
  laporanFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  laporanDate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  laporanDateIcon: {
    fontSize: 10,
  },
  laporanDateText: {
    fontSize: 10,
    color: '#94A3B8',
  },
  laporanArrow: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  laporanArrowText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
  },
  
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 50,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
  },
  emptyIconBox: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyIcon: {
    fontSize: 40,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 20,
    textAlign: 'center',
  },
  emptyButton: {
    borderRadius: 30,
    overflow: 'hidden',
  },
  emptyButtonGradient: {
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
  },
  bottomSpacer: {
    height: 30,
  },
});