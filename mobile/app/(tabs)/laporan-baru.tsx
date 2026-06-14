import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import { ActivityIndicator, Menu } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { laporanAPI, categoryAPI } from '../../services/api';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '../../constants/colors';
import { LinearGradient } from 'expo-linear-gradient';

interface Category {
  id: number;
  name: string;
}

export default function BuatLaporanScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [lokasi, setLokasi] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [image, setImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [loading, setLoading] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);

  useEffect(() => {
    fetchCategories();
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Izin Diperlukan', 'Aplikasi memerlukan izin akses galeri untuk mengupload foto');
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await categoryAPI.getAll();
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  // Fungsi untuk reset semua form
  const resetForm = () => {
    setTitle('');
    setLokasi('');
    setDescription('');
    setCategoryId(null);
    setImage(null);
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.5,
      base64: false,
    });

    if (!result.canceled && result.assets && result.assets[0]) {
      setImage(result.assets[0]);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Judul laporan harus diisi');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Error', 'Deskripsi laporan harus diisi');
      return;
    }

    setLoading(true);

    try {
      let imageAsset = null;
      if (image) {
        imageAsset = {
          uri: image.uri,
          type: image.mimeType || 'image/jpeg',
          name: image.fileName || `photo_${Date.now()}.jpg`,
        };
      }

      await laporanAPI.create({
        title,
        lokasi,
        description,
        category_id: categoryId,
        image: imageAsset,
      });
      
      // Reset form setelah berhasil
      resetForm();
      
      Alert.alert(
        'Sukses', 
        'Laporan berhasil dikirim', 
        [
          { 
            text: 'OK', 
            onPress: () => {
              // Optional: kembali ke halaman sebelumnya
              // router.back();
              // Atau tetap di halaman ini dengan form kosong
            }
          }
        ]
      );
    } catch (error: any) {
      console.error('Submit error:', error);
      if (error.response?.status === 413) {
        Alert.alert('Error', 'File gambar terlalu besar. Maksimal 2MB setelah kompresi');
      } else {
        Alert.alert('Error', error.response?.data?.message || 'Gagal mengirim laporan');
      }
    } finally {
      setLoading(false);
    }
  };

  const selectedCategory = categories.find((c) => c.id === categoryId);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      
      {/* Header - lebih ramping */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Buat Laporan Baru</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.form}>
          {/* Judul Laporan */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Judul Laporan</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Masukkan judul laporan"
              placeholderTextColor="#94A3B8"
            />
          </View>

          {/* Lokasi Kejadian */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Lokasi Kejadian</Text>
            <TextInput
              style={styles.input}
              value={lokasi}
              onChangeText={setLokasi}
              placeholder="Contoh: Jl. Merdeka No. 123"
              placeholderTextColor="#94A3B8"
            />
          </View>

          {/* Kategori */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Kategori</Text>
            <Menu
              visible={menuVisible}
              onDismiss={() => setMenuVisible(false)}
              anchor={
                <TouchableOpacity style={styles.categoryButton} onPress={() => setMenuVisible(true)}>
                  <Text style={styles.categoryButtonText}>
                    {selectedCategory ? selectedCategory.name : 'Pilih Kategori'}
                  </Text>
                  <Text style={styles.categoryButtonArrow}>▼</Text>
                </TouchableOpacity>
              }
            >
              {categories.map((cat) => (
                <Menu.Item
                  key={cat.id}
                  onPress={() => {
                    setCategoryId(cat.id);
                    setMenuVisible(false);
                  }}
                  title={cat.name}
                />
              ))}
            </Menu>
          </View>

          {/* Deskripsi Laporan */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Deskripsi Laporan</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Jelaskan laporan Anda secara detail..."
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
          </View>

          {/* Foto Pendukung */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Foto Pendukung</Text>
            <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
              <Text style={styles.imageButtonIcon}>📷</Text>
              <Text style={styles.imageButtonText}>{image ? 'Ganti Foto' : 'Pilih Foto'}</Text>
            </TouchableOpacity>

            {image && (
              <View style={styles.imagePreviewContainer}>
                <Image source={{ uri: image.uri }} style={styles.imagePreview} />
                <TouchableOpacity style={styles.removeImage} onPress={() => setImage(null)}>
                  <Text style={styles.removeText}>✕</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Tombol Aksi */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()}>
              <Text style={styles.cancelButtonText}>Batal</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              <LinearGradient
                colors={['#F093FB', '#F5576C']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.submitButtonGradient}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.submitButtonText}>Kirim Laporan</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Spacer bottom untuk navbar */}
          <View style={styles.bottomSpacer} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 10,
  },
  
  // Header - lebih ramping
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 0,
    paddingBottom: 8,
    marginTop: -15,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backButton: {
    padding: 6,
    marginLeft: -6,
  },
  backButtonText: {
    fontSize: 26,
    color: Colors.primary,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1E293B',
  },
  headerPlaceholder: {
    width: 38,
  },
  
  // Form
  form: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  fieldContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 5,
  },
  input: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    color: '#1E293B',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  
  // Category Button
  categoryButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 12,
  },
  categoryButtonText: {
    fontSize: 14,
    color: '#1E293B',
  },
  categoryButtonArrow: {
    fontSize: 12,
    color: '#94A3B8',
  },
  
  // Image Button
  imageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 100,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
  },
  imageButtonIcon: {
    fontSize: 24,
  },
  imageButtonText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '500',
  },
  imagePreviewContainer: {
    position: 'relative',
    marginTop: 12,
    alignItems: 'center',
  },
  imagePreview: {
    width: '100%',
    height: 180,
    borderRadius: 16,
  },
  removeImage: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 20,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  
  // Buttons
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    marginBottom: 0,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
  },
  submitButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonGradient: {
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  
  // Spacer untuk bottom navbar
  bottomSpacer: {
    height: 80,
  },
});