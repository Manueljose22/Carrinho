import { Tabs } from 'expo-router';
import {
  CalendarBlank,
  House,
  MapPin,
  Megaphone,
  UserCircle,
} from 'phosphor-react-native';
import { colors } from '../../constants/Colors';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#94A3B8',
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          marginBottom: 3,
        },
        tabBarStyle: {
          height: 64,
          paddingTop: 7,
          paddingBottom: 5,
          borderTopColor: colors.outline,
          backgroundColor: colors.surface,
          elevation: 8,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Início',
          tabBarIcon: ({ color, size }) => <House size={size} color={String(color)} weight="fill" />,
        }}
      />
      <Tabs.Screen
        name="agenda"
        options={{
          title: 'Escala',
          tabBarIcon: ({ color, size }) => <CalendarBlank size={size} color={String(color)} />,
        }}
      />
      <Tabs.Screen
        name="locais"
        options={{
          title: 'Locais',
          tabBarIcon: ({ color, size }) => <MapPin size={size} color={String(color)} />,
        }}
      />
      <Tabs.Screen
        name="avisos"
        options={{
          title: 'Avisos',
          tabBarIcon: ({ color, size }) => <Megaphone size={size} color={String(color)} />,
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size }) => <UserCircle size={size} color={String(color)} />,
        }}
      />
      <Tabs.Screen name="two" options={{ href: null }} />
    </Tabs>
  );
}
