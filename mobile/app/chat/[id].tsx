import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    SafeAreaView,
    StatusBar,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { chatAPI } from '../../services/api';
import { Colors } from '../../constants/colors';

interface Message {
    id: number;
    room_id: number;
    sender_id: number;
    sender_name: string;
    sender_role: string;
    message: string;
    created_at: string;
    is_read: boolean;
}

interface Room {
    id: number;
    laporan_id: number;
    user_id: number;
    admin_id: number;
    admin_name: string;
    laporan_title: string;
    laporan_status: string;
}

export default function ChatDetailScreen() {
    const { id, laporanId, title } = useLocalSearchParams();
    const router = useRouter();
    const { user } = useAuth();
    const [room, setRoom] = useState<Room | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const flatListRef = useRef<FlatList>(null);

    const fetchData = async () => {
        try {
            // Jika ada room_id langsung
            if (id) {
                // GET messages by room_id
                const response = await chatAPI.getMessages(Number(id));
                console.log('📩 Messages response:', response.data);
                
                if (response.data.room) {
                    setRoom(response.data.room);
                }
                if (response.data.messages) {
                    setMessages(response.data.messages);
                } else if (Array.isArray(response.data)) {
                    setMessages(response.data);
                } else {
                    setMessages([]);
                }
                
                // Mark as read
                await chatAPI.markAsRead(Number(id));
            } 
            // Jika ada laporanId, get or create room dulu
            else if (laporanId) {
                const response = await chatAPI.getOrCreateRoom(Number(laporanId));
                console.log('🏠 Room response:', response.data);
                
                if (response.data.room) {
                    setRoom(response.data.room);
                    // Update URL dengan room_id yang benar
                    // router.setParams({ id: response.data.room.id.toString() });
                }
                if (response.data.messages) {
                    setMessages(response.data.messages);
                } else {
                    setMessages([]);
                }
            }
        } catch (error) {
            console.error('❌ Error fetching chat data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        
        // Polling setiap 3 detik untuk update pesan baru
        const interval = setInterval(() => {
            if (id) {
                chatAPI.getMessages(Number(id)).then(response => {
                    if (response.data.messages) {
                        setMessages(response.data.messages);
                    } else if (Array.isArray(response.data)) {
                        setMessages(response.data);
                    }
                }).catch(console.error);
            }
        }, 3000);
        
        return () => clearInterval(interval);
    }, [id, laporanId]);

    const sendMessage = async () => {
        if (!inputText.trim()) return;
        
        const roomId = room?.id || Number(id);
        if (!roomId) {
            console.error('No room id available');
            return;
        }
        
        setSending(true);
        try {
            await chatAPI.sendMessage(roomId, inputText);
            setInputText('');
            await fetchData();
            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
        } catch (error) {
            console.error('Error sending message:', error);
        } finally {
            setSending(false);
        }
    };

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const isToday = date.toDateString() === now.toDateString();
        
        if (isToday) {
            return 'Hari ini';
        }
        return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long' });
    };

    const renderMessage = ({ item, index }: { item: Message; index: number }) => {
        const isMyMessage = item.sender_id === user?.id;
        const showDate = index === 0 || formatDate(item.created_at) !== formatDate(messages[index - 1]?.created_at);
        
        return (
            <View key={item.id}>
                {showDate && (
                    <View style={styles.dateHeader}>
                        <Text style={styles.dateText}>{formatDate(item.created_at)}</Text>
                    </View>
                )}
                <View style={[styles.messageRow, isMyMessage ? styles.myMessageRow : styles.otherMessageRow]}>
                    {!isMyMessage && (
                        <View style={styles.avatarContainer}>
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>{item.sender_name?.charAt(0)}</Text>
                            </View>
                        </View>
                    )}
                    <View style={[styles.messageBubble, isMyMessage ? styles.myBubble : styles.otherBubble]}>
                        {!isMyMessage && (
                            <Text style={styles.senderName}>
                                {item.sender_role === 'admin' ? '👑 Admin' : item.sender_name}
                            </Text>
                        )}
                        <Text style={[styles.messageText, isMyMessage && styles.myBubbleText]}>
                            {item.message}
                        </Text>
                        <Text style={styles.messageTime}>{formatTime(item.created_at)}</Text>
                    </View>
                </View>
            </View>
        );
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.center}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </SafeAreaView>
        );
    }

    const displayTitle = room?.laporan_title || (title ? decodeURIComponent(title as string) : 'Chatroom');
    const displaySubtitle = `Laporan #${room?.laporan_id || laporanId}`;

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
            
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Text style={styles.backButtonText}>←</Text>
                    </TouchableOpacity>
                    <View style={styles.headerInfo}>
                        <Text style={styles.headerTitle} numberOfLines={1}>
                            {displayTitle}
                        </Text>
                        <Text style={styles.headerSubtitle}>{displaySubtitle}</Text>
                    </View>
                </View>

                {/* Messages List */}
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderMessage}
                    onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                    onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.messagesList}
                    ListEmptyComponent={
                        <View style={styles.emptyMessages}>
                            <Text style={styles.emptyMessagesText}>
                                Belum ada pesan. Kirim pesan pertama!
                            </Text>
                        </View>
                    }
                />

                {/* Input Area */}
                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.input}
                        value={inputText}
                        onChangeText={setInputText}
                        placeholder="Tulis pesan..."
                        multiline
                        maxLength={500}
                        placeholderTextColor={Colors.gray}
                    />
                    <TouchableOpacity
                        style={[styles.sendButton, (!inputText.trim() || sending) && styles.sendButtonDisabled]}
                        onPress={sendMessage}
                        disabled={!inputText.trim() || sending}
                    >
                        <Text style={styles.sendButtonText}>📤</Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    container: {
        flex: 1,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.white,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    backButton: {
        padding: 8,
        marginRight: 8,
    },
    backButtonText: {
        fontSize: 24,
        color: Colors.primary,
    },
    headerInfo: {
        flex: 1,
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.black,
    },
    headerSubtitle: {
        fontSize: 12,
        color: Colors.gray,
        marginTop: 2,
    },
    messagesList: {
        padding: 16,
        paddingBottom: 20,
        flexGrow: 1,
    },
    dateHeader: {
        alignItems: 'center',
        marginVertical: 12,
    },
    dateText: {
        fontSize: 11,
        color: Colors.gray,
        backgroundColor: '#e5e7eb',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
        overflow: 'hidden',
    },
    messageRow: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    myMessageRow: {
        justifyContent: 'flex-end',
    },
    otherMessageRow: {
        justifyContent: 'flex-start',
    },
    avatarContainer: {
        marginRight: 8,
    },
    avatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: Colors.primary + '20',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.primary,
    },
    messageBubble: {
        maxWidth: '75%',
        padding: 12,
        borderRadius: 20,
    },
    myBubble: {
        backgroundColor: Colors.primary,
        borderBottomRightRadius: 4,
    },
    otherBubble: {
        backgroundColor: Colors.white,
        borderBottomLeftRadius: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    senderName: {
        fontSize: 11,
        fontWeight: '600',
        color: Colors.primary,
        marginBottom: 4,
    },
    messageText: {
        fontSize: 14,
        color: Colors.black,
        lineHeight: 20,
    },
    myBubbleText: {
        color: Colors.white,
    },
    messageTime: {
        fontSize: 9,
        color: Colors.gray,
        marginTop: 4,
        alignSelf: 'flex-end',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: Colors.white,
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
    },
    input: {
        flex: 1,
        backgroundColor: Colors.lightGray,
        borderRadius: 25,
        paddingHorizontal: 16,
        paddingVertical: 10,
        maxHeight: 100,
        fontSize: 14,
    },
    sendButton: {
        marginLeft: 12,
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sendButtonDisabled: {
        backgroundColor: Colors.gray + '80',
    },
    sendButtonText: {
        fontSize: 20,
        color: Colors.white,
    },
    emptyMessages: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 50,
    },
    emptyMessagesText: {
        color: Colors.gray,
        textAlign: 'center',
    },
});