import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    SafeAreaView,
    StatusBar,
} from 'react-native';
import { ActivityIndicator, Avatar } from 'react-native-paper';
import { useRouter, useFocusEffect } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { chatAPI } from '../../services/api';
import { Colors } from '../../constants/colors';
import { LinearGradient } from 'expo-linear-gradient';

interface ChatRoom {
    id: number;
    laporan_id: number;
    laporan_title: string;
    laporan_status: string;
    user_name: string;
    admin_name?: string;
    unread_count: number;
    updated_at: string;
    status: string;
    last_message?: string;
    last_message_time?: string;
}

export default function ChatListScreen() {
    const { user } = useAuth();
    const router = useRouter();
    const [rooms, setRooms] = useState<ChatRoom[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchRooms = async () => {
        try {
            const response = await chatAPI.getRooms();
            setRooms(response.data || []);
        } catch (error) {
            console.error('Error fetching chat rooms:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchRooms();
        }, [])
    );

    const onRefresh = () => {
        setRefreshing(true);
        fetchRooms();
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const now = new Date();
        const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) {
            return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
        } else if (diffDays === 1) {
            return 'Kemarin';
        } else if (diffDays < 7) {
            return `${diffDays} hari lalu`;
        } else {
            return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
        }
    };

    const getStatusColor = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'pending': return '#f59e0b';
            case 'diproses': return '#3b82f6';
            case 'selesai': return '#10b981';
            case 'approved': return '#10b981';
            case 'ditolak': return '#ef4444';
            case 'rejected': return '#ef4444';
            default: return Colors.gray;
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'pending': return 'Pending';
            case 'diproses': return 'Diproses';
            case 'selesai': return 'Selesai';
            case 'approved': return 'Selesai';
            case 'ditolak': return 'Ditolak';
            case 'rejected': return 'Ditolak';
            default: return status || '-';
        }
    };

    const getStatusBg = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'pending': return '#fef3c7';
            case 'diproses': return '#dbeafe';
            case 'selesai': return '#d1fae5';
            case 'approved': return '#d1fae5';
            case 'ditolak': return '#fee2e2';
            case 'rejected': return '#fee2e2';
            default: return '#f0f0f0';
        }
    };

    const renderItem = ({ item }: { item: ChatRoom }) => (
        <TouchableOpacity
            style={styles.chatItem}
            onPress={() => router.push(`/chat/${item.id}?laporanId=${item.laporan_id}&title=${encodeURIComponent(item.laporan_title)}`)}
            activeOpacity={0.7}
        >
            <View style={styles.avatarContainer}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>💬</Text>
                </View>
                {item.unread_count > 0 && (
                    <View style={styles.unreadBadge}>
                        <Text style={styles.unreadText}>
                            {item.unread_count > 99 ? '99+' : item.unread_count}
                        </Text>
                    </View>
                )}
            </View>
            <View style={styles.chatInfo}>
                <View style={styles.chatHeader}>
                    <Text style={styles.chatTitle} numberOfLines={1}>
                        {item.laporan_title || 'Tanpa Judul'}
                    </Text>
                    <Text style={styles.chatTime}>{formatDate(item.updated_at)}</Text>
                </View>
                <View style={styles.chatFooter}>
                    <Text style={styles.chatUser}>👤 {item.user_name}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusBg(item.laporan_status) }]}>
                        <Text style={[styles.statusText, { color: getStatusColor(item.laporan_status) }]}>
                            {getStatusLabel(item.laporan_status)}
                        </Text>
                    </View>
                </View>
                {item.last_message && (
                    <Text style={styles.lastMessage} numberOfLines={1}>
                        💬 {item.last_message}
                    </Text>
                )}
            </View>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
            
            {/* Modern Banner Chatroom */}
            <LinearGradient
                colors={['#667eea', '#764ba2', '#f093fb']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.banner}
            >
                <View style={styles.bannerContent}>
                    <View>
                        <Text style={styles.bannerTitle}>💬 Chatroom</Text>
                        <Text style={styles.bannerSubtitle}>Diskusi dengan petugas terkait laporan Anda</Text>
                    </View>
                    <View style={styles.bannerIcon}>
                        <Text style={styles.bannerIconText}>💬</Text>
                    </View>
                </View>
            </LinearGradient>

            {rooms.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyIcon}>💬</Text>
                    <Text style={styles.emptyText}>Belum ada chatroom</Text>
                    <Text style={styles.emptySubtext}>
                        Chatroom akan muncul ketika Anda membuat laporan
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={rooms}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderItem}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.listContent}
                    style={styles.flatList}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    flatList: {
        flex: 1,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
    },
    // Modern Banner
    banner: {
        marginHorizontal: 16,
        marginTop: 16,
        marginBottom: 20,
        borderRadius: 24,
        overflow: 'hidden',
    },
    bannerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
    },
    bannerTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.white,
        marginBottom: 4,
    },
    bannerSubtitle: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.8)',
    },
    bannerIcon: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    bannerIconText: {
        fontSize: 28,
    },
    listContent: {
        padding: 16,
        paddingBottom: 80,
    },
    chatItem: {
        flexDirection: 'row',
        backgroundColor: Colors.white,
        borderRadius: 20,
        padding: 14,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    avatarContainer: {
        position: 'relative',
        marginRight: 14,
    },
    avatar: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: Colors.primary + '15',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.primary + '30',
    },
    avatarText: {
        fontSize: 24,
    },
    unreadBadge: {
        position: 'absolute',
        top: -4,
        right: -4,
        backgroundColor: Colors.danger,
        borderRadius: 12,
        minWidth: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 4,
        borderWidth: 2,
        borderColor: Colors.white,
    },
    unreadText: {
        color: Colors.white,
        fontSize: 10,
        fontWeight: 'bold',
    },
    chatInfo: {
        flex: 1,
    },
    chatHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    chatTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: Colors.black,
        flex: 1,
        marginRight: 8,
    },
    chatTime: {
        fontSize: 10,
        color: Colors.gray,
    },
    chatFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 6,
    },
    chatUser: {
        fontSize: 12,
        color: Colors.gray,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 12,
    },
    statusText: {
        fontSize: 10,
        fontWeight: '500',
    },
    lastMessage: {
        fontSize: 12,
        color: Colors.gray,
        marginTop: 4,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    emptyIcon: {
        fontSize: 60,
        marginBottom: 16,
    },
    emptyText: {
        fontSize: 16,
        fontWeight: '500',
        color: Colors.gray,
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: 12,
        color: Colors.gray,
        textAlign: 'center',
    },
});