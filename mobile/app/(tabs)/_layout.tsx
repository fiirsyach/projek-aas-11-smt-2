import { Tabs } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { Colors } from '../../constants/colors';
import { Ionicons } from '@expo/vector-icons';
import { View, ActivityIndicator, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

function TabBarIcon(props: { name: keyof typeof Ionicons.glyphMap; color: string }) {
  return <Ionicons size={24} style={{ marginBottom: -3 }} {...props} />;
}

export default function TabLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.white }} edges={['bottom']}>
      <Tabs
        screenOptions={{
          headerStyle: {
            backgroundColor: Colors.white,
          },
          headerTintColor: Colors.black,
          headerShadowVisible: false,
          tabBarActiveTintColor: Colors.primary,
          tabBarInactiveTintColor: Colors.gray,
          tabBarStyle: {
            position: 'absolute',
            left: 16,
            right: 16,
            bottom: Platform.OS === 'ios' ? 30 : 20,
            height: 65,
            borderRadius: 22,
            backgroundColor: Colors.white,
            borderTopWidth: 0,
            elevation: 10,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 5 },
            shadowOpacity: 0.08,
            shadowRadius: 10,
            paddingBottom: Platform.OS === 'ios' ? 10 : 5,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            marginBottom: Platform.OS === 'ios' ? 5 : 3,
          },
        }}
      >
        <Tabs.Screen 
          name="index" 
          options={{ 
            title: 'Beranda', 
            tabBarIcon: ({ color }) => <TabBarIcon name="home" color={color} /> 
          }} 
        />
        <Tabs.Screen 
          name="explore" 
          options={{ 
            title: 'Laporan Publik', 
            tabBarIcon: ({ color }) => <TabBarIcon name="globe-outline" color={color} /> 
          }} 
        />
        <Tabs.Screen 
          name="laporan-baru" 
          options={{ 
            title: '', 
            tabBarIcon: ({ focused }) => (
              <LinearGradient
                colors={['#F093FB', '#F5576C']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginTop: -20,
                  shadowColor: '#F5576C',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 5,
                }}
              >
                <Ionicons name="add" size={32} color="#FFFFFF" />
              </LinearGradient>
            ),
            tabBarLabel: () => null,
          }} 
        />
        <Tabs.Screen 
          name="chat" 
          options={{ 
            title: 'Chat', 
            tabBarIcon: ({ color }) => <TabBarIcon name="chatbubble-outline" color={color} /> 
          }} 
        />
        <Tabs.Screen 
          name="profil" 
          options={{ 
            title: 'Profil', 
            tabBarIcon: ({ color }) => <TabBarIcon name="person-outline" color={color} /> 
          }} 
        />
        <Tabs.Screen name="admin" options={{ href: null }} />
        <Tabs.Screen name="super-admin" options={{ href: null }} />
      </Tabs>
    </SafeAreaView>
  );
}