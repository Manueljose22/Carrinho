import {
  ArrowRightIcon,
  BellIcon,
  CalendarBlankIcon,
  CalendarCheckIcon,
  ClockIcon,
  InfoIcon,
  MapPinIcon,
  MapTrifoldIcon,
  MegaphoneIcon,
  PushPinIcon,
  UsersIcon,
} from 'phosphor-react-native';
import { useRouter } from 'expo-router';
import { ScrollView, Text, View, Pressable, Image, RefreshControl } from 'react-native';
import { useEffect, useState, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors as baseColors } from '@/src/constants/Colors';
import { SectionHeading } from '@/src/components/home/SectionHeading';
import { QuickAccessCard } from '@/src/components/home/QuickAccessCard';
import { useShiftStore } from '../../features/coordenador/turnos/turnos-store';
import { useLocationsQuery } from '../../features/coordenador/locais/hooks/locais-hooks';
import { useNoticeStore } from '../../features/coordenador/avisos/avisos-store';
import { EmptyState } from '../../components/states/InterfaceStates';
import { useMyShiftSignupsQuery } from '../../features/shifts/hooks/shifts-hooks';

function formatShiftDate(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  if (!year || !month || !day) return date;
  return new Date(year, month - 1, day, 12).toLocaleDateString('pt-AO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

function formatNoticeDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('pt-AO', { day: '2-digit', month: 'short' });
}

export default function HomeScreen() {
  const router = useRouter();
  const { colorScheme } = useColorScheme();
  const colors = colorScheme === 'dark' ? { ...baseColors, background: '#020617', surface: '#0F172A', surfaceSubtle: '#1E293B', outline: '#334155', text: '#F1F5F9', secondary: '#94A3B8', primaryContainer: '#172554', warningContainer: '#422006', warningText: '#FBBF24', errorContainer: '#450A0A', error: '#F87171' } : baseColors;
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const shifts = useShiftStore((state) => state.shifts);
  const shiftsLoading = useShiftStore((state) => state.loading);
  const shiftsError = useShiftStore((state) => state.error);
  const loadRange = useShiftStore((state) => state.loadRange);
  const locationsQuery = useLocationsQuery();
  const locations = locationsQuery.data ?? [];
  const locationsLoading = locationsQuery.isLoading;
  const mySignupsQuery = useMyShiftSignupsQuery();
  const refetchMySignups = mySignupsQuery.refetch;
  const notices = useNoticeStore((state) => state.notices);
  const noticesLoading = useNoticeStore((state) => state.loading);
  const noticesError = useNoticeStore((state) => state.error);
  const loadNotices = useNoticeStore((state) => state.loadNotices);
  useEffect(() => {
    const from = new Date();
    from.setHours(0, 0, 0, 0);
    const to = new Date(from);
    to.setDate(to.getDate() + 90);
    void loadRange(from, to).catch(() => undefined);
    void loadNotices(false);
  }, [loadRange, loadNotices]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const from = new Date();
      from.setHours(0, 0, 0, 0);
      const to = new Date(from);
      to.setDate(to.getDate() + 90);
      await Promise.allSettled([
        loadRange(from, to),
        loadNotices(false),
        refetchMySignups(),
        queryClient.invalidateQueries(),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [loadRange, loadNotices, refetchMySignups, queryClient]);

  const now = Date.now();
  const nextSignup = (mySignupsQuery.data ?? [])
    .filter((signup) => (
      signup.status === 'active'
      && signup.shift
      && signup.shift.status !== 'cancelled'
      && new Date(signup.shift.ends_at).getTime() >= now
    ))
    .sort((a, b) => (
      new Date(a.shift!.starts_at).getTime() - new Date(b.shift!.starts_at).getTime()
    ))[0];
  const nextShift = nextSignup?.shift ?? null;

  const activeLocations = locations.filter((location) => location.active).length;
  const publishedShifts = shifts.filter((shift) => !shift.cancelled).length;
  const recentNotices = notices
    .filter((notice) => !notice.archived)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 2);

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: colors.background }} edges={['top']}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-7"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} colors={[colors.primary]} />}
      >
        <View className="mb-7 mt-2 flex-row items-center justify-between">
          <View className="flex-row items-center">
            <View className="mr-3 h-14 w-14">
              <Image source={require('../../assets/images/icon.png')} className="h-full w-full" />
            </View>
            <View>
              <Text className="text-xs font-medium" style={{ color: colors.secondary }}>
                Escala de serviço
              </Text>
              <Text className="text-xl font-extrabold" style={{ color: colors.text }}>
                Carrinho
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => router.push('/avisos')}
            className="h-11 w-11 items-center justify-center rounded-full border"
            style={{ backgroundColor: colors.surface, borderColor: colors.outline }}
            accessibilityRole="button"
            accessibilityLabel="Abrir avisos"
          >
            <BellIcon size={21} color={colors.text} />
            {recentNotices.length > 0 ? (
              <View className="absolute right-2 top-2 h-2 w-2 rounded-full" style={{ backgroundColor: colors.primary }} />
            ) : null}
          </Pressable>
        </View>

        <View className="mb-6">
          <Text className="text-2xl font-extrabold" style={{ color: colors.text }}>
            Bem-vindo
          </Text>
          <Text className="mt-1 text-sm" style={{ color: colors.secondary }}>
            Consulte os turnos e as informações da escala.
          </Text>
        </View>

        <SectionHeading
          title="O teu próximo turno"
          action="Ver agenda"
          onPress={() => router.push('/agenda')}
        />

        {nextShift ? (
          <View className="mb-7 overflow-hidden rounded-3xl" style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.outline }}>
            <View className="p-4">
              <View className="mb-4 flex-row items-center justify-between">
                <View className="flex-row items-center rounded-full px-3 py-1.5" style={{ backgroundColor: colors.primaryContainer }}>
                  <View className="mr-2 h-2 w-2 rounded-full" style={{ backgroundColor: colors.primary }} />
                  <Text className="text-xs font-bold" style={{ color: colors.primary }}>
                    Inscrição confirmada · {formatShiftDate(nextShift.starts_at.slice(0, 10))}
                  </Text>
                </View>
                <CalendarCheckIcon size={21} color={colors.primary} weight="duotone" />
              </View>

              <Text className="text-2xl font-extrabold" style={{ color: colors.text }}>
                {new Date(nextShift.starts_at).toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })} – {new Date(nextShift.ends_at).toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })}
              </Text>
              <View className="mt-3 flex-row items-center">
                <MapPinIcon size={18} color={colors.primary} weight="fill" />
                <Text className="ml-2 flex-1 text-sm font-semibold" style={{ color: colors.text }}>
                  {nextShift.service_point?.name ?? 'Ponto de serviço'}
                </Text>
              </View>

              <View className="mt-4 rounded-2xl p-3" style={{ backgroundColor: colors.background }}>
                <View className="mb-2 flex-row items-center">
                  <ClockIcon size={16} color={colors.secondary} />
                  <Text className="ml-2 text-xs" style={{ color: colors.secondary }}>
                    {formatShiftDate(nextShift.starts_at.slice(0, 10))}
                  </Text>
                </View>
                <View className="flex-row items-center">
                  <UsersIcon size={16} color={colors.secondary} />
                  <Text className="ml-2 text-xs" style={{ color: colors.secondary }}>
                    A tua participação está registada na escala.
                  </Text>
                </View>
              </View>

              <Text className="mt-3 text-xs leading-5" style={{ color: colors.secondary }}>
                Consulta os detalhes do turno para confirmares o local e as instruções de serviço.
              </Text>
            </View>
            <Pressable
              onPress={() => router.push({ pathname: '/turno/[id]', params: { id: nextShift.id } })}
              className="flex-row items-center justify-center py-3.5"
              style={{ backgroundColor: colors.primaryContainer }}
            >
              <Text className="mr-2 text-sm font-bold" style={{ color: colors.primary }}>
                Ver detalhes do turno
              </Text>
              <ArrowRightIcon size={17} color={colors.primary} weight="bold" />
            </Pressable>
          </View>
        ) : (
          <View className="mb-7">
            <EmptyState
              title={mySignupsQuery.isLoading ? "A carregar a tua inscrição..." : mySignupsQuery.isError ? "Não foi possível carregar a tua inscrição" : "Sem próximos turnos inscritos"}
              description={mySignupsQuery.isError ? mySignupsQuery.error.message : "Quando te inscreveres num turno da agenda, o próximo compromisso aparecerá aqui."}
              icon={<CalendarBlankIcon size={27} color={colors.primary} />}
              action={mySignupsQuery.isError
                ? { label: 'Tentar novamente', onPress: () => void refetchMySignups() }
                : { label: 'Abrir agenda', onPress: () => router.push('/agenda') }}
            />
          </View>
        )}

        <SectionHeading title="Acesso rápido" />
        <View className="mb-7 flex-row gap-3">
          <QuickAccessCard
            icon={<CalendarBlankIcon size={22} color={colors.primary} weight="duotone" />}
            title="Escala de serviço"
            subtitle={shiftsLoading ? 'A carregar turnos...' : shiftsError ? 'Não foi possível carregar turnos' : `${publishedShifts} turnos nos próximos 90 dias`}
            onPress={() => router.push('/agenda')}
          />
          <QuickAccessCard
            icon={<MapTrifoldIcon size={22} color={colors.primary} weight="duotone" />}
            title="Pontos de serviço"
            subtitle={locationsLoading ? "A carregar locais..." : locationsQuery.isError ? "Não foi possível carregar locais" : `${activeLocations} locais activos`}
            onPress={() => router.push('/locais')}
          />
        </View>

        <SectionHeading title="Avisos importantes" action="Ver todos" onPress={() => router.push('/avisos')} />
        <View className="gap-3">
          {noticesLoading ? (
            <EmptyState
              title="A carregar avisos..."
              description="Estamos a consultar os avisos publicados pela congregação."
              icon={<MegaphoneIcon size={27} color={colors.primary} />}
            />
          ) : noticesError ? (
            <EmptyState
              title="Não foi possível carregar os avisos"
              description={noticesError}
              icon={<MegaphoneIcon size={27} color={colors.primary} />}
              action={{ label: 'Tentar novamente', onPress: () => void loadNotices(false) }}
            />
          ) : recentNotices.map((notice) => (
            <Pressable
              key={notice.id}
              onPress={() => router.push('/avisos')}
              className="flex-row rounded-2xl border p-4"
              style={{ backgroundColor: colors.surface, borderColor: colors.outline }}
            >
              <View
                className="mr-3 h-10 w-10 items-center justify-center rounded-xl"
                style={{ backgroundColor: notice.category === 'Urgente' ? colors.errorContainer : notice.category === 'Alteração de escala' ? colors.warningContainer : colors.primaryContainer }}
              >
                {notice.category === 'Alteração de escala'
                  ? <PushPinIcon size={20} color={colors.warningText} weight="fill" />
                  : notice.category === 'Urgente'
                    ? <InfoIcon size={20} color={colors.error} weight="fill" />
                    : <MegaphoneIcon size={20} color={colors.primary} weight="duotone" />}
              </View>
              <View className="flex-1">
                <View className="mb-1 flex-row items-center">
                  <Text className="text-[10px] font-bold uppercase tracking-wide" style={{ color: colors.secondary }}>
                    {notice.category} · {formatNoticeDate(notice.createdAt)}
                  </Text>
                  {notice.pinned ? <PushPinIcon size={12} color={colors.primary} weight="fill" /> : null}
                </View>
                <Text className="text-sm font-bold" style={{ color: colors.text }}>
                  {notice.title}
                </Text>
                <Text numberOfLines={2} className="mt-1 text-xs leading-5" style={{ color: colors.secondary }}>
                  {notice.message}
                </Text>
              </View>
              <ArrowRightIcon size={17} color={colors.secondary} />
            </Pressable>
          ))}
          {!noticesLoading && !noticesError && recentNotices.length === 0 ? (
            <EmptyState
              title="Sem avisos publicados"
              description="Os avisos do Coordenador aparecerão aqui."
              icon={<MegaphoneIcon size={27} color={colors.primary} />}
            />
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
