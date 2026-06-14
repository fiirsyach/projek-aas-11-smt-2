import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Card, Avatar, useTheme } from 'react-native-paper';
import { getImageUrl as getImageUrlFromApi } from '../services/api';
import StatusBadge from './StatusBadge';

interface Laporan {
  id: number;
  title: string;
  description: string;
  lokasi: string;
  status: string;
  image_url: string | null;
  user_name: string;
  category_name: string | null;
  created_at: string;
}

interface LaporanCardProps {
  laporan: Laporan;
  onPress: () => void;
  isOwner?: boolean;
}

const LaporanCard: React.FC<LaporanCardProps> = ({ laporan, onPress, isOwner }) => {
  const theme = useTheme();
  const [imageRatio, setImageRatio] = useState(1);

const imageUrl = getImageUrlFromApi(laporan.image_url);

useEffect(() => {
  if (imageUrl) {
    Image.getSize(
      imageUrl,
      (width, height) => {
        setImageRatio(width / height);
      },
      () => {
        setImageRatio(1);
      }
    );
  }
}, [imageUrl]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <TouchableOpacity onPress={onPress}>
      <Card style={styles.card} mode="elevated">
        {imageUrl && (
            <Image
              source={{ uri: imageUrl }}
              style={[
                styles.image,
                {
                  aspectRatio: imageRatio,
                },
              ]}
              resizeMode="cover"
            />
          )}
        <Card.Content>
          <View style={styles.header}>
            <View style={styles.titleContainer}>
              <Text style={styles.title} numberOfLines={1}>
                {laporan.title}
              </Text>
              {isOwner && (
                <View style={styles.ownerBadge}>
                  <Text style={styles.ownerText}>Saya</Text>
                </View>
              )}
            </View>
            <StatusBadge status={laporan.status} />
          </View>
          <Text style={styles.location} numberOfLines={1}>
            📍 {laporan.lokasi || 'Lokasi tidak disebutkan'}
          </Text>
          {laporan.category_name && (
            <Text style={styles.category}>📁 {laporan.category_name}</Text>
          )}
          <Text style={styles.description} numberOfLines={2}>
            {laporan.description}
          </Text>
          <View style={styles.footer}>
            <View style={styles.userInfo}>
              <Avatar.Icon size={24} icon="account" style={styles.avatar} />
              <Text style={styles.userName}>{laporan.user_name}</Text>
            </View>
            <Text style={styles.date}>{formatDate(laporan.created_at)}</Text>
          </View>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
    card: {
    marginBottom: 16,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#fff',
    elevation: 4,
  },
    image: {
    width: '100%',
    minHeight: 180,
    maxHeight: 450,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    marginTop: 8,
  },
  titleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  ownerBadge: {
    backgroundColor: '#dbeafe',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  ownerText: {
    fontSize: 10,
    color: '#2563eb',
    fontWeight: '500',
  },
  location: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  category: {
    fontSize: 11,
    color: '#6b7280',
    marginBottom: 4,
    backgroundColor: '#f3f4f6',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  description: {
    fontSize: 13,
    color: '#4b5563',
    marginTop: 4,
    lineHeight: 18,
  },
    footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    backgroundColor: '#e5e7eb',
    marginRight: 4,
  },
  userName: {
    fontSize: 12,
    color: '#6b7280',
  },
  date: {
    fontSize: 10,
    color: '#9ca3af',
  },
});

export default LaporanCard;