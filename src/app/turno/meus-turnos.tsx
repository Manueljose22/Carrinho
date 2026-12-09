import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeftIcon,
  CalendarCheckIcon,
  CalendarXIcon,
  ClockCounterClockwiseIcon,
  MapPinIcon,
} from 'phosphor-react-native';
import { EmptyState } from '../../components/states/InterfaceStates';
import {
  useCancelShiftSignupMutation,
  useMyShiftSignupsQuery,
} from '../../features/shifts/hooks/shifts-hooks';

type TabKey = 'upcoming' | 'past' | 'cancelled';

const tabs: { key: TabKey; label: string }[] = [
  { key: 'upcoming', label: 'Próximos' },
  { key: 'past', label: 'Passados' },
  { key: 'cancelled', label: 'Cancelados' },
];

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('pt-AO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function MyShiftsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>('upcoming');
  const signupsQuery = useMyShiftSignupsQuery();
  const cancelMutation = useCancelShiftSignupMutation();
  const now = Date.now();

  const signups = useMemo(() => {
    const rows = signupsQuery.data ?? [];
    return rows.filter((signup) => {
      const shift = signup.shift;
      if (!shift) return activeTab === 'cancelled' && signup.status === 'cancelled';
      if (activeTab === 'cancelled') return signup.status === 'cancelled';
      if (activeTab === 'past') {
        return signup.status === 'active' && new Date(shift.ends_at).getTime() < now;
      }
      return signup.status === 'active' && new Date(shift.ends_at).getTime() >= now;
    });
  }, [signupsQuery.data, activeTab, now]);

  function confirmCancel(signupId: string) {
    Alert.alert(
      'Cancelar inscrição',
      'Tens a certeza de que pretendes cancelar a tua participação neste turno?',
      [
        { text: 'Manter inscrição', style: 'cancel' },
        {
          text: 'Cancelar inscrição',
          style: 'destructive',
          onPress: () => cancelMutation.mutate(signupId, {
            onError: (error) => Alert.alert('Não foi possível cancelar', error.message),
          }),
        },
      ],
    );
  }

  const content = activeTab === 'upcoming'
    ? { title: 'Sem inscrições próximas', description: 'Quando te inscreveres num turno, ele aparecerá aqui.', icon: <CalendarCheckIcon size={27} color="#2563EB" /> }
    : activeTab === 'past'
      ? { title: 'Sem turnos anteriores', description: 'Os turnos em que participaste serão apresentados aqui depois de concluídos.', icon: <ClockCounterClockwiseIcon size={27} color="#2563EB" /> }
      : { title: 'Sem inscrições canceladas', description: 'As inscrições que cancelares ficarão disponíveis nesta secção.', icon: <CalendarXIcon size={27} color="#2563EB" /> };

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950" edges={['top']}>
      <View className="border-b border-slate-200 bg-white dark:bg-slate-900 px-4 pb-3 pt-3">
        <View className="mb-3 flex-row items-center gap-2">
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Voltar ao perfil"
            className="-ml-2 h-11 w-11 items-center justify-center rounded-full active:bg-slate-100 dark:bg-slate-800"
          >
            <ArrowLeftIcon size={24} color="#0F172A" />
          </Pressable>
          <Text className="text-lg font-semibold text-slate-900 dark:text-slate-100">Meus turnos</Text>
        </View>

        <View className="flex-row gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                className={`min-h-10 flex-1 items-center justify-center rounded-md px-1 ${active ? 'border border-slate-200 bg-white dark:bg-slate-900' : ''}`}
              >
                <Text className={`text-xs font-semibold ${active ? 'text-slate-900 dark:text-slate-100' : 'text-slate-500 dark:text-slate-400'}`}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {signupsQuery.isLoading ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-sm text-slate-500 dark:text-slate-400">A carregar as tuas inscrições...</Text>
        </View>
      ) : signupsQuery.isError ? (
        <View className="flex-1 justify-center px-5">
          <EmptyState
            title="Não foi possível carregar os turnos"
            description={signupsQuery.error.message}
            action={{ label: 'Tentar novamente', onPress: () => void signupsQuery.refetch() }}
          />
        </View>
      ) : signups.length === 0 ? (
        <View className="flex-1 justify-center px-4 py-6">
          <EmptyState
            title={content.title}
            description={content.description}
            icon={content.icon}
            action={{ label: 'Explorar escala', onPress: () => router.push('/agenda') }}
          />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 28 }} className="flex-1">
          <View className="gap-3">
            {signups.map((signup) => {
              const shift = signup.shift;
              const point = shift?.service_point;
              return (
                <View key={signup.id} className="rounded-xl border border-slate-200 bg-white dark:bg-slate-900 p-4">
                  <Text className="text-sm font-semibold capitalize text-slate-500 dark:text-slate-400">
                    {shift ? formatDate(shift.starts_at) : 'Turno indisponível'}
                  </Text>
                  {shift ? (
                    <>
                      <Text className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
                        {new Date(shift.starts_at).toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })}
                        {' – '}
                        {new Date(shift.ends_at).toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })}
                      </Text>
                      <View className="mt-3 flex-row items-center">
                        <MapPinIcon size={18} color="#2563EB" />
                        <Text className="ml-2 flex-1 text-sm text-slate-700 dark:text-slate-300">
                          {point?.name ?? 'Local não disponível'}
                        </Text>
                      </View>
                      {point?.service_address ? (
                        <Text className="ml-6 mt-1 text-xs text-slate-500 dark:text-slate-400">{point.service_address}</Text>
                      ) : null}
                    </>
                  ) : null}
                  <View className="mt-3 flex-row items-center justify-between border-t border-slate-100 pt-3">
                    <Text className={`text-xs font-semibold ${signup.status === 'active' ? 'text-blue-700' : 'text-slate-500 dark:text-slate-400'}`}>
                      {signup.status === 'active' ? 'Inscrição activa' : 'Inscrição cancelada'}
                    </Text>
                    {signup.status === 'active' && shift && new Date(shift.ends_at).getTime() >= now ? (
                      <Pressable
                        disabled={cancelMutation.isPending}
                        onPress={() => confirmCancel(signup.id)}
                        className="rounded-lg border border-red-200 px-3 py-2"
                      >
                        <Text className="text-xs font-semibold text-red-700">
                          Cancelar inscrição
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
