import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, StatusBar } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { Pressable, ScrollView, Text, View, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeftIcon, CalendarBlankIcon, MapPinIcon, UsersThreeIcon, UserCircleIcon,
  MegaphoneIcon, PlusIcon, CaretRightIcon, UserPlusIcon, ClockIcon, SignOutIcon,
} from 'phosphor-react-native';
import { useShiftStore } from '../../features/coordenador/turnos/turnos-store';
import { useLocationsQuery } from '../../features/coordenador/locais/hooks/locais-hooks';
import { usePublishersQuery } from '../../features/coordenador/publicadores/hooks/publicadores-hooks';
import { useInviteStore } from '../../features/coordenador/convites/convites-store';
import { useNoticeStore } from '../../features/coordenador/avisos/avisos-store';
import { authService } from '../../services/auth/authService';
import { useAuth } from '../../features/auth/AuthProvider';

const tools = [
  {
    title: 'Gerir turnos',
    description: 'Criar, editar e gerir inscrições',
    icon: CalendarBlankIcon,
    route: '/coordenador/turnos',
  },
  {
    title: 'Gerir pontos de serviço',
    description: 'Locais e pontos de recolha',
    icon: MapPinIcon,
    route: '/coordenador/locais',
  },
  {
    title: 'Gerir publicadores',
    description: 'Membros, funções e convites',
    icon: UsersThreeIcon,
    route: '/coordenador/publicadores',
  },
  {
    title: 'Gerir avisos',
    description: 'Publicar, fixar e arquivar avisos',
    icon: MegaphoneIcon,
    route: '/coordenador/avisos',
  },
];

function mondayOf(date: Date) {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  value.setDate(value.getDate() - ((value.getDay() + 6) % 7));
  return value;
}

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function formatShiftDate(value: string) {
  const [year, month, day] = value.split('-');
  return day && month ? `${day}/${month}` : value;
}

function shiftHasNotEnded(shift: { date: string; end: string }, now: number) {
  // Os horários do domínio são apresentados no fuso fixo de Angola (UTC+1).
  const endsAt = new Date(`${shift.date}T${shift.end}:00+01:00`).getTime();
  return Number.isFinite(endsAt) && endsAt > now;
}

export default function CoordinatorDashboardScreen() {
  const router = useRouter();
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [currentTime, setCurrentTime] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(Date.now()), 60_000);
    return () => clearInterval(interval);
  }, []);
  const loadRange = useShiftStore((state) => state.loadRange);
  const loadInvites = useInviteStore((state) => state.loadInvites);
  const loadNotices = useNoticeStore((state) => state.loadNotices);
  const notices = useNoticeStore((state) => state.notices);
  const shifts = useShiftStore((state) => state.shifts);
  const { data: locations = [] } = useLocationsQuery();
  const { data: publishers = [] } = usePublishersQuery();
  const invites = useInviteStore((state) => state.invites);

  const currentWeekStart = useMemo(() => mondayOf(new Date()), []);
  const currentWeekEnd = useMemo(() => {
    const end = new Date(currentWeekStart);
    end.setDate(end.getDate() + 7);
    return end;
  }, [currentWeekStart]);

  useEffect(() => {
    void loadRange(currentWeekStart, currentWeekEnd).catch(() => undefined);
    void loadInvites().catch(() => undefined);
    void loadNotices(true);
  }, [currentWeekStart, currentWeekEnd, loadRange, loadInvites, loadNotices]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.allSettled([
        loadRange(currentWeekStart, currentWeekEnd),
        loadInvites(),
        loadNotices(true),
        queryClient.invalidateQueries(),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [currentWeekStart, currentWeekEnd, loadRange, loadInvites, loadNotices, queryClient]);

  const weekShifts = useMemo(() => {
    const start = mondayOf(new Date());
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    const startKey = dateKey(start);
    const endKey = dateKey(end);
    return shifts.filter((shift) => !shift.cancelled && shift.date >= startKey && shift.date < endKey);
  }, [shifts]);

  const completeShifts = weekShifts.filter((shift) => shift.publishers.length >= shift.capacity).length;
  const needingPartner = weekShifts
    .filter((shift) => (
      shift.publishers.length < shift.capacity
      && shiftHasNotEnded(shift, currentTime)
    ))
    .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
  const activeLocations = locations.filter((location) => location.active).length;
  const activePublishers = publishers.filter((publisher) => publisher.active && publisher.role === 'Publicador').length;
  const pendingInvites = invites.filter((invite) => invite.status === 'pending' && new Date(invite.expiresAt).getTime() > Date.now()).length;

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <StatusBar barStyle="dark-content" />
      <View className="border-b border-slate-200 bg-white px-4 pb-4 pt-2">
        <View className="mb-3 flex-row items-center">
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Voltar ao perfil"
            className="mr-2 h-10 w-10 items-center justify-center rounded-full active:bg-slate-100"
          >
            <ArrowLeftIcon size={23} color="#0F172A" />
          </Pressable>
          <View className="flex-1">
            <Text className="text-xs font-medium text-slate-500">{profile?.congregation?.name ?? 'A carregar congregação...'}</Text>
            <Text className="text-xl font-bold text-slate-900">Área do Coordenador</Text>
          </View>
          <Pressable
            onPress={() => Alert.alert(
              'Terminar sessão',
              'Queres sair desta conta neste dispositivo?',
              [
                { text: 'Cancelar', style: 'cancel' },
                {
                  text: 'Terminar sessão',
                  style: 'destructive',
                  onPress: async () => {
                    try {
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
            )}
            className="mr-2 h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white active:bg-slate-100"
            accessibilityRole="button"
            accessibilityLabel="Terminar sessão"
          >
            <SignOutIcon size={21} color="#B91C1C" />
          </Pressable>
          <Pressable
            onPress={() => router.push('/coordenador/turnos/novo' as never)}
            className="h-11 w-11 items-center justify-center rounded-xl bg-blue-600 active:bg-blue-700"
            accessibilityRole="button"
            accessibilityLabel="Criar turno"
          >
            <PlusIcon size={22} color="#FFFFFF" weight="bold" />
          </Pressable>
        </View>

        <View className="flex-row gap-2">
          <View className="flex-1 rounded-xl bg-blue-50 p-3">
            <Text className="text-2xl font-bold text-blue-900">{weekShifts.length}</Text>
            <Text className="mt-1 text-xs text-blue-900">Turnos esta semana</Text>
          </View>
          <View className="flex-1 rounded-xl border border-slate-200 bg-white p-3">
            <Text className="text-2xl font-bold text-slate-900">{completeShifts}</Text>
            <Text className="mt-1 text-xs text-slate-500">Turnos completos</Text>
          </View>
          <View className="flex-1 rounded-xl bg-amber-50 p-3">
            <Text className="text-2xl font-bold text-amber-800">{needingPartner.length}</Text>
            <Text className="mt-1 text-xs text-amber-800">Precisam parceiro</Text>
          </View>
        </View>

        <Pressable
          onPress={() => router.push('/(tabs)')}
          accessibilityRole="button"
          accessibilityLabel="Abrir painel do publicador"
          className="mt-3 min-h-12 flex-row items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 active:bg-blue-100"
        >
          <UserCircleIcon size={20} color="#1D4ED8" weight="fill" />
          <Text className="text-sm font-semibold text-blue-800">Abrir painel do Publicador</Text>
          <CaretRightIcon size={17} color="#1D4ED8" />
        </Pressable>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 12 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#2563EB" colors={["#2563EB"]} />}
      >
        <Text className="mb-1 text-base font-bold text-slate-900">Ferramentas de gestão</Text>

        {tools.map((item) => {
          const Icon = item.icon;
          let detail = '';
          if (item.title === 'Gerir turnos') detail = `${weekShifts.length} turnos esta semana`;
          if (item.title === 'Gerir pontos de serviço') detail = `${activeLocations} pontos activos`;
          if (item.title === 'Gerir publicadores') detail = `${activePublishers} activos · ${pendingInvites} convites pendentes`;
          if (item.title === 'Gerir avisos') detail = `${notices.filter((notice) => !notice.archived).length} avisos publicados`;

          return (
            <Pressable
              key={item.title}
              onPress={() => router.push(item.route as never)}
              className="flex-row items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 active:border-blue-300 active:bg-blue-50"
            >
              <View className="h-12 w-12 items-center justify-center rounded-xl bg-blue-50">
                <Icon size={24} color="#2563EB" weight="duotone" />
              </View>
              <View className="min-w-0 flex-1">
                <Text className="text-base font-semibold text-slate-900">{item.title}</Text>
                <Text className="mt-1 text-sm text-slate-500">{item.description}</Text>
                <Text className="mt-1 text-xs font-medium text-blue-700">{detail}</Text>
              </View>
              <CaretRightIcon size={20} color="#94A3B8" />
            </Pressable>
          );
        })}

        <View className="mt-3 gap-3">
          <View className="flex-row items-center justify-between">
            <Text className="text-base font-bold text-slate-900">A precisar de parceiro</Text>
            <Pressable onPress={() => router.push('/coordenador/turnos' as never)} className="flex-row items-center">
              <Text className="text-sm font-semibold text-blue-600">Ver todos</Text>
              <CaretRightIcon size={16} color="#2563EB" />
            </Pressable>
          </View>

          {needingPartner.length ? needingPartner.slice(0, 4).map((shift) => (
            <View key={shift.id} className="rounded-xl border border-amber-200 bg-white p-4">
              <View className="flex-row items-center justify-between gap-2">
                <View className="rounded-full bg-amber-50 px-2.5 py-1">
                  <Text className="text-xs font-semibold text-amber-800">{formatShiftDate(shift.date)} · {shift.start}–{shift.end}</Text>
                </View>
                <Text className="text-xs font-semibold text-amber-800">{shift.publishers.length}/{shift.capacity} inscritos</Text>
              </View>
              <Text className="mt-3 text-base font-semibold text-slate-900">{shift.place}</Text>
              <Text className="mt-1 text-sm text-slate-500">{shift.publishers.length ? shift.publishers.join(', ') : 'Ainda sem publicadores'} · Falta{shift.capacity - shift.publishers.length > 1 ? 'm' : ''} {shift.capacity - shift.publishers.length} parceiro{shift.capacity - shift.publishers.length > 1 ? 's' : ''}</Text>
              <Pressable
                onPress={() => router.push('/coordenador/turnos' as never)}
                className="mt-4 min-h-11 flex-row items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 active:bg-blue-700"
              >
                <UserPlusIcon size={18} color="#FFFFFF" />
                <Text className="text-sm font-semibold text-white">Gerir inscrições</Text>
              </Pressable>
            </View>
          )) : (
            <View className="items-center rounded-xl border border-slate-200 bg-white px-5 py-7">
              <ClockIcon size={28} color="#94A3B8" />
              <Text className="mt-2 text-sm font-semibold text-slate-800">Todos os turnos estão preenchidos</Text>
              <Text className="mt-1 text-center text-xs text-slate-500">Não há turnos a precisar de publicadores nesta semana.</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
