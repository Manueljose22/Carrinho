import { Stack } from 'expo-router';

export default function CoordinatorLayout() {
  return <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }} />;
}
