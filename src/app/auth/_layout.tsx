import 'react-native-reanimated';
import '../../../global.css';
import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="signIn" />
      <Stack.Screen name="codigo-convite" />
      <Stack.Screen name="configurar-conta" />
      <Stack.Screen name="email-enviado" />
      <Stack.Screen name="confirmacao" />
      <Stack.Screen name="convite-invalido" />
    </Stack>
  );
}
