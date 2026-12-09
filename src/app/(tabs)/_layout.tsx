import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Tabs } from 'expo-router';
import { useColorScheme } from 'nativewind';
import { CalendarBlankIcon, HouseIcon, MapPinIcon, MegaphoneIcon, UserCircleIcon } from 'phosphor-react-native';
import { colors } from '../../constants/Colors';
import { useAuth } from '../../features/auth/AuthProvider';

export default function TabLayout() {
  const router = useRouter();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { session, profile, isInitializing, isProfileLoading } = useAuth();

  useEffect(() => {
    if (!isInitializing && !session) {
      router.replace('/auth/signIn');
    }
  }, [isInitializing, session, router]);

  if (isInitializing || (session && isProfileLoading)) {
    return (
      <View className="flex-1 items-center justify-center bg-white dark:bg-slate-950">
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!session || !profile) return null;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: isDark ? '#94A3B8' : '#94A3B8',
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600', marginBottom: 3 },
        tabBarStyle: {
          height: 64,
          paddingTop: 7,
          paddingBottom: 5,
          borderTopColor: isDark ? '#334155' : colors.outline,
          backgroundColor: isDark ? '#0F172A' : colors.surface,
          elevation: 8,
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Início', tabBarIcon: ({ color, size }) => <HouseIcon size={size} color={String(color)} weight="fill" /> }} />
      <Tabs.Screen name="agenda" options={{ title: 'Escala', tabBarIcon: ({ color, size }) => <CalendarBlankIcon size={size} color={String(color)} /> }} />
      <Tabs.Screen name="locais" options={{ title: 'Locais', tabBarIcon: ({ color, size }) => <MapPinIcon size={size} color={String(color)} /> }} />
      <Tabs.Screen name="avisos" options={{ title: 'Avisos', tabBarIcon: ({ color, size }) => <MegaphoneIcon size={size} color={String(color)} /> }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarIcon: ({ color, size }) => <UserCircleIcon size={size} color={String(color)} /> }} />
    </Tabs>
  );
}
