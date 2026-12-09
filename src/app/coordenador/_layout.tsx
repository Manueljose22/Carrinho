import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { colors } from '../../constants/Colors';
import { useAuth } from '../../features/auth/AuthProvider';

export default function CoordinatorLayout() {
  const router = useRouter();
  const { session, profile, isInitializing, isProfileLoading } = useAuth();

  useEffect(() => {
    if (!isInitializing && !isProfileLoading && (!session || profile?.role !== 'coordinator')) {
      router.replace(session ? '/(tabs)' : '/auth/signIn');
    }
  }, [isInitializing, isProfileLoading, session, profile, router]);

  if (isInitializing || (session && isProfileLoading)) {
    return (
      <View className="flex-1 items-center justify-center bg-white dark:bg-slate-900">
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!session || profile?.role !== 'coordinator') return null;

  return <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }} />;
}
