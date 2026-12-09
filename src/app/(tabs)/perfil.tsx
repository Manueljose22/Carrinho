import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  BellRingingIcon, CalendarDotsIcon, CaretRightIcon,
  GearIcon, IdentificationCardIcon, SignOutIcon, ShieldCheckIcon,
} from 'phosphor-react-native';
import { colors } from '../../constants/Colors';
import { useAuth } from '../../features/auth/AuthProvider';
import { authService } from '../../services/auth/authService';
import { notificacoesService } from '../../features/notificacoes/notificacoes-service';

type ProfileRowProps = {
  icon: React.ReactNode;
  title: string;
  onPress: () => void;
  trailing?: React.ReactNode;
};

function ProfileRow({ icon, title, onPress, trailing }: ProfileRowProps) {
  return (
    <Pressable onPress={onPress} className="min-h-[58px] flex-row items-center justify-between px-4 py-3 active:bg-slate-50 dark:active:bg-slate-800">
      <View className="flex-row items-center gap-3">
        {icon}
        <Text className="text-sm font-medium text-slate-900 dark:text-white">{title}</Text>
      </View>
      <View className="flex-row items-center gap-2">
        {trailing}
        <CaretRightIcon size={19} color="#64748B" />
      </View>
    </Pressable>
  );
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('') || 'C';
}

export default function ProfileScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { profile, session } = useAuth();

  const openCoordinatorArea = () => router.push('/coordenador');

  const openSettings = () => router.push('/definicoes');

  const signOut = () => Alert.alert(
    'Terminar sessão',
    'Queres sair desta conta neste dispositivo?',
    [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Terminar sessão',
        style: 'destructive',
        onPress: async () => {
          try {
            await notificacoesService.deactivateDevice();
            await authService.logout();
            queryClient.clear();
            router.replace('/auth/signIn');
          } catch (error) {
            Alert.alert(
              'Não foi possível terminar sessão',
              error instanceof Error ? error.message : 'Verifica a ligação à internet e tenta novamente.',
            );
          }
        },
      },
    ],
  );

  const name = profile?.full_name?.trim() || session?.user.email || 'Utilizador';
  const roleLabel = profile?.role === 'coordinator' ? 'Coordenador' : 'Publicador';
  const congregationName = profile?.congregation?.name || 'Congregação';

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950" edges={['top']}>
      <View className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 px-4 pb-3 pt-3">
        <Text className="text-xl font-bold text-slate-900 dark:text-white">Perfil</Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 28, gap: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center gap-4 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 p-4">
          <View className="h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-600">
            <Text className="text-xl font-bold text-white">{initials(name)}</Text>
          </View>
          <View className="min-w-0 flex-1 gap-1">
            <View className="flex-row flex-wrap items-center gap-2">
              <Text className="text-lg font-semibold text-slate-900 dark:text-white">{name}</Text>
              <View className="rounded-full bg-blue-50 px-2 dark:bg-blue-950 py-1">
                <Text className="text-[10px] font-semibold text-blue-900 dark:text-blue-200">{roleLabel}</Text>
              </View>
            </View>
            <Text className="text-sm text-slate-500 dark:text-slate-400">{congregationName}</Text>
            {!!profile?.phone && <Text className="text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">{profile.phone}</Text>}
            {!!session?.user.email && <Text className="text-xs text-slate-500 dark:text-slate-400">{session.user.email}</Text>}
          </View>
        </View>

        {profile?.role === 'coordinator' && (
          <Pressable
            onPress={openCoordinatorArea}
            className="flex-row items-center justify-between gap-3 rounded-xl border border-blue-600 bg-blue-50 p-4 active:bg-white"
          >
            <View className="flex-1 flex-row items-center gap-3">
              <View className="h-11 w-11 items-center justify-center rounded-lg bg-blue-600">
                <ShieldCheckIcon size={23} color="#FFFFFF" weight="fill" />
              </View>
              <View className="flex-1">
                <Text className="text-base font-semibold text-blue-900 dark:text-blue-200">Área do Coordenador</Text>
                <Text className="mt-1 text-sm leading-5 text-blue-900 dark:text-blue-200">Gerir turnos, locais, publicadores e avisos</Text>
              </View>
            </View>
            <CaretRightIcon size={22} color="#2563EB" />
          </Pressable>
        )}

        <View className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <ProfileRow
            icon={<CalendarDotsIcon size={22} color={colors.primary} />}
            title="Meus turnos"
            onPress={() => router.push('/turno/meus-turnos')}
          />
          <View className="h-px bg-slate-200 dark:bg-slate-800" />
          <ProfileRow
            icon={<BellRingingIcon size={22} color={colors.primary} />}
            title="Preferências de notificações"
            onPress={() => router.push('/notificacoes')}
          />
          <View className="h-px bg-slate-200 dark:bg-slate-800" />
          <ProfileRow
            icon={<GearIcon size={22} color={colors.primary} />}
            title="Definições da aplicação"
            onPress={openSettings}
          />
          <View className="h-px bg-slate-200 dark:bg-slate-800" />
          <ProfileRow
            icon={<IdentificationCardIcon size={22} color={colors.primary} />}
            title="Informações da conta"
            onPress={() => Alert.alert('Informações da conta', session?.user.email ?? 'Conta autenticada')}
          />
        </View>

        <Pressable
          onPress={signOut}
          className="min-h-12 flex-row items-center justify-center gap-2 rounded-lg border border-red-600 bg-red-100 px-5 dark:bg-red-950 py-3 active:bg-red-600"
        >
          <SignOutIcon size={20} color="#991B1B" />
          <Text className="text-sm font-semibold text-red-800 dark:text-red-200">Terminar sessão</Text>
        </Pressable>

        <Text className="text-center text-xs text-slate-400">Carrinho</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
