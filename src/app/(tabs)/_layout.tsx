import { Tabs } from 'expo-router';
import {CalendarBlankIcon,HouseIcon,MapPinIcon,MegaphoneIcon,UserCircleIcon} from 'phosphor-react-native';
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
          tabBarIcon: ({ color, size }) => <HouseIcon size={size} color={String(color)} weight="fill" />,
        }}
      />
      <Tabs.Screen
        name="agenda"
        options={{
          title: 'Escala',
          tabBarIcon: ({ color, size }) => <CalendarBlankIcon size={size} color={String(color)} />,
        }}
      />
      <Tabs.Screen
        name="locais"
        options={{
          title: 'Locais',
          tabBarIcon: ({ color, size }) => <MapPinIcon size={size} color={String(color)} />,
        }}
      />
      <Tabs.Screen
        name="avisos"
        options={{
          title: 'Avisos',
          tabBarIcon: ({ color, size }) => <MegaphoneIcon size={size} color={String(color)} />,
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size }) => <UserCircleIcon size={size} color={String(color)} />,
        }}
      />
      <Tabs.Screen name="meus-turnos" options={{ href: null }} />
      <Tabs.Screen name="two" options={{ href: null }} />
    </Tabs>
  );
}
