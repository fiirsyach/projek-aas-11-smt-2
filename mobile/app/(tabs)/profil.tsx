import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { Avatar, Button, Divider, List } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { Colors } from '../../constants/colors';

export default function ProfilScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    Alert.alert('Konfirmasi', 'Apakah Anda yakin ingin logout?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login' as any);
        },
      },
    ]);
  };

  const getRoleLabel = () => {
    switch (user?.role) {
      case 'super_admin':
        return 'Super Administrator';
      case 'admin':
        return 'Administrator';
      default:
        return 'Warga Masyarakat';
    }
  };

  const getRoleColor = () => {
    switch (user?.role) {
      case 'super_admin':
        return '#ef4444';
      case 'admin':
        return '#8b5cf6';
      default:
        return Colors.primary;
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Avatar.Text
          size={80}
          label={user?.name?.charAt(0) || 'U'}
          style={[styles.avatar, { backgroundColor: getRoleColor() }]}
        />
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={[styles.role, { color: getRoleColor() }]}>{getRoleLabel()}</Text>
      </View>

      <Divider />

      <List.Section>
        <List.Item
          title="Email"
          description={user?.email}
          left={(props) => <List.Icon {...props} icon="email" />}
        />
        <List.Item
          title="Role"
          description={getRoleLabel()}
          left={(props) => <List.Icon {...props} icon="account" />}
        />
      </List.Section>

      <Divider />

      <Button
        mode="outlined"
        onPress={handleLogout}
        style={styles.logoutButton}
        textColor={Colors.danger}
        icon="logout"
      >
        Logout
      </Button>

      <Text style={styles.version}>Version 1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.lightGray },
  header: { alignItems: 'center', padding: 24, backgroundColor: Colors.white },
  avatar: { marginBottom: 12 },
  name: { fontSize: 20, fontWeight: 'bold', color: Colors.black },
  role: { fontSize: 14, marginTop: 4 },
  logoutButton: { margin: 16, borderColor: Colors.danger },
  version: { textAlign: 'center', color: Colors.gray, fontSize: 12, marginBottom: 20 },
});