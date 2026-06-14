import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { TextInput, Button, Snackbar, ActivityIndicator } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { Colors } from '../../constants/colors';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Email dan password harus diisi');
      return;
    }

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      // Redirect ke dashboard user
      router.replace('/(tabs)');
    } else {
      setError(result.message || 'Login gagal');
    }
  };

  const demoAccounts = [
    { label: 'User 1', email: 'budi@gmail.com', password: 'password123' },
    { label: 'User 2', email: 'siti@gmail.com', password: 'password123' },
    { label: 'User 3', email: 'dedi@gmail.com', password: 'password123' },
  ];

  const fillDemo = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Text style={styles.logo}>📢</Text>
          </View>
          <Text style={styles.title}>PELAKOR</Text>
          <Text style={styles.subtitle}>Pelayanan Laporan Keluhan Online Rakyat</Text>
          <View style={styles.mobileBadge}>
            <Text style={styles.mobileBadgeText}>Mobile Version</Text>
          </View>
        </View>

        <View style={styles.form}>
          <TextInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            mode="outlined"
            autoCapitalize="none"
            keyboardType="email-address"
            style={styles.input}
            left={<TextInput.Icon icon="email" />}
          />
          <TextInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            mode="outlined"
            secureTextEntry
            style={styles.input}
            left={<TextInput.Icon icon="lock" />}
          />

          <Button
            mode="contained"
            onPress={handleLogin}
            loading={loading}
            disabled={loading}
            style={styles.button}
            buttonColor={Colors.primary}
          >
            Login
          </Button>
          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>Belum punya akun? </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
              <Text style={styles.registerLink}>Daftar di sini</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.demoContainer}>
            <Text style={styles.demoTitle}>Akun Demo (Warga):</Text>
            <View style={styles.demoButtons}>
              {demoAccounts.map((acc) => (
                <TouchableOpacity
                  key={acc.label}
                  style={styles.demoButton}
                  onPress={() => fillDemo(acc.email, acc.password)}
                >
                  <Text style={styles.demoButtonText}>{acc.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.infoContainer}>
            <Text style={styles.infoText}>
              ⚠️ Aplikasi mobile khusus untuk warga
            </Text>
            <Text style={styles.infoSubtext}>
              Admin & Super Admin silakan akses melalui website
            </Text>
          </View>
        </View>
      </ScrollView>

      <Snackbar visible={!!error} onDismiss={() => setError('')} duration={3000}>
        {error}
      </Snackbar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.lightGray,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    fontSize: 60,
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.gray,
    marginTop: 5,
    textAlign: 'center',
  },
  mobileBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginTop: 8,
  },
  mobileBadgeText: {
    fontSize: 12,
    color: Colors.white,
  },
  form: {
  backgroundColor: Colors.white,

  borderRadius: 28,

  padding: 24,

  elevation: 5,

  shadowColor: '#000',

  shadowOffset: {
    width: 0,
    height: 5,
  },

  shadowOpacity: 0.08,

  shadowRadius: 10,
},
  input: {
    marginBottom: 16,
    backgroundColor: Colors.white,
  },
  button: {
  marginTop: 10,

  borderRadius: 14,

  paddingVertical: 8,
},
  demoContainer: {
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray,
  },
  demoTitle: {
    fontSize: 12,
    color: Colors.gray,
    marginBottom: 8,
    textAlign: 'center',
  },
  demoButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  demoButton: {
    backgroundColor: Colors.lightGray,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  demoButtonText: {
    fontSize: 12,
    color: Colors.primary,
  },
  infoContainer: {
    marginTop: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray,
    alignItems: 'center',
  },
  infoText: {
    fontSize: 12,
    color: '#ef4444',
    textAlign: 'center',
  },
  infoSubtext: {
    fontSize: 10,
    color: Colors.gray,
    textAlign: 'center',
    marginTop: 4,
  },
  logoCircle: {
  width: 100,
  height: 100,

  borderRadius: 50,

  backgroundColor: '#DBEAFE',

  justifyContent: 'center',
  alignItems: 'center',

  marginBottom: 16,
},
registerContainer: {
  flexDirection: 'row',
  justifyContent: 'center',
  marginTop: 16,
},
registerText: {
  fontSize: 14,
  color: Colors.gray,
},
registerLink: {
  fontSize: 14,
  color: Colors.primary,
  fontWeight: '600',
},
});