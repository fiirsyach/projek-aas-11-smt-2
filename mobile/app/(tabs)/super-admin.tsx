import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';

export default function SuperAdminDashboard() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Akses Terbatas</Text>
      <Text style={styles.subtitle}>
        Dashboard Super Admin hanya tersedia di website.
      </Text>
      <Text style={styles.subtitle}>
        Silakan akses melalui komputer.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.lightGray,
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.danger,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.gray,
    textAlign: 'center',
  },
});