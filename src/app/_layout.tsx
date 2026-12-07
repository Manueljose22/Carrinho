import 'react-native-reanimated';
import '../../global.css';
import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack initialRouteName="index" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="iniciar-sessao" />
      <Stack.Screen name="codigo-convite" />
      <Stack.Screen name="configurar-conta" />
      <Stack.Screen name="convite-invalido" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}
