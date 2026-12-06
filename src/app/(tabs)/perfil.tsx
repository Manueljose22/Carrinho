import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArchiveBoxIcon, BellRingingIcon, CalendarDotsIcon, CaretRightIcon,
  GearIcon, IdentificationCardIcon, SignOutIcon, ShieldCheckIcon,
} from 'phosphor-react-native';
import { colors } from '../../constants/Colors';

type ProfileRowProps = {
  icon: React.ReactNode;
  title: string;
  onPress: () => void;
  trailing?: React.ReactNode;
};

function ProfileRow({ icon, title, onPress, trailing }: ProfileRowProps) {
  return (
    <Pressable onPress={onPress} className="min-h-[58px] flex-row items-center justify-between px-4 py-3 active:bg-slate-50">
      <View className="flex-row items-center gap-3">
        {icon}
        <Text className="text-sm font-medium text-slate-900">{title}</Text>
      </View>
      <View className="flex-row items-center gap-2">
        {trailing}
        <CaretRightIcon size={19} color="#64748B" />
      </View>
    </Pressable>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const openCoordinatorArea = () => Alert.alert(
    'Área do Coordenador',
    'A gestão de turnos, locais, publicadores e avisos será disponibilizada quando a área de administração estiver implementada.',
  );

  const openNotificationPreferences = () => Alert.alert(
    'Preferências de notificações',
    'Queres receber notificações sobre alterações de escala e avisos importantes?',
    [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: notificationsEnabled ? 'Desactivar' : 'Activar',
        onPress: () => setNotificationsEnabled(value => !value),
      },
    ],
  );

  const openSettings = () => Alert.alert(
    'Definições da aplicação',
    'As definições de conta e aplicação serão disponibilizadas nesta secção.',
  );

  const signOut = () => Alert.alert(
    'Terminar sessão',
    'A autenticação ainda não está ligada. Esta acção ficará disponível quando o sistema de contas estiver implementado.',
    [{ text: 'Fechar', style: 'cancel' }],
  );

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <View className="border-b border-slate-200 bg-white px-4 pb-3 pt-3">
        <Text className="text-xl font-bold text-slate-900">Perfil</Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 28, gap: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
          <View className="h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-600">
            <Text className="text-xl font-bold text-white">MD</Text>
          </View>
          <View className="min-w-0 flex-1 gap-1">
            <View className="flex-row flex-wrap items-center gap-2">
              <Text className="text-lg font-semibold text-slate-900">Mateus Domingos</Text>
              <View className="rounded-full bg-blue-50 px-2 py-1">
                <Text className="text-[10px] font-semibold text-blue-900">Coordenador</Text>
              </View>
            </View>
            <Text className="text-sm text-slate-500">Congregação Maianga</Text>
            <Text className="text-xs font-medium tabular-nums text-slate-500">+244 923 456 789</Text>
          </View>
        </View>

        <Pressable
          onPress={openCoordinatorArea}
          className="flex-row items-center justify-between gap-3 rounded-xl border border-blue-600 bg-blue-50 p-4 active:bg-white"
        >
          <View className="flex-1 flex-row items-center gap-3">
            <View className="h-11 w-11 items-center justify-center rounded-lg bg-blue-600">
              <ShieldCheckIcon size={23} color="#FFFFFF" weight="fill" />
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-blue-900">Área do Coordenador</Text>
              <Text className="mt-1 text-sm leading-5 text-blue-900">Gerir turnos, locais, publicadores e avisos</Text>
            </View>
          </View>
          <CaretRightIcon size={22} color="#2563EB" />
        </Pressable>

        <View className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <ProfileRow
            icon={<CalendarDotsIcon size={22} color={colors.primary} />}
            title="Meus turnos"
            onPress={() => router.push('/agenda')}
            trailing={<View className="rounded-full bg-slate-100 px-2 py-1"><Text className="text-[11px] font-semibold text-slate-800">2</Text></View>}
          />
          <View className="h-px bg-slate-200" />
          <ProfileRow
            icon={<BellRingingIcon size={22} color={colors.primary} />}
            title="Preferências de notificações"
            onPress={openNotificationPreferences}
            trailing={<Text className="text-xs font-medium text-slate-500">{notificationsEnabled ? 'Activadas' : 'Desactivadas'}</Text>}
          />
          <View className="h-px bg-slate-200" />
          <ProfileRow
            icon={<GearIcon size={22} color={colors.primary} />}
            title="Definições da aplicação"
            onPress={openSettings}
          />
          <View className="h-px bg-slate-200" />
          <ProfileRow
            icon={<IdentificationCardIcon size={22} color={colors.primary} />}
            title="Informações da conta"
            onPress={() => Alert.alert('Informações da conta', 'Os dados apresentados neste perfil são de demonstração.')}
          />
        </View>

        <Pressable
          onPress={signOut}
          className="min-h-12 flex-row items-center justify-center gap-2 rounded-lg border border-red-600 bg-red-100 px-5 py-3 active:bg-red-600"
        >
          <SignOutIcon size={20} color="#991B1B" />
          <Text className="text-sm font-semibold text-red-800">Terminar sessão</Text>
        </Pressable>

        <Text className="text-center text-xs text-slate-400">Carrinho · Perfil de demonstração</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
