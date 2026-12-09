import { useMemo } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeftIcon,
  CalendarBlankIcon,
  MapPinIcon,
  UsersThreeIcon,
  WarningCircleIcon,
} from 'phosphor-react-native';
import {
  useCancelShiftSignupMutation,
  useMyShiftSignupsQuery,
  useShiftDetailsQuery,
  useSignupForShiftMutation,
} from '../../features/shifts/hooks/shifts-hooks';
import { EmptyState } from '../../components/states/InterfaceStates';

function formatDate(value: string) {
  const date = new Date(value);
  const formatted = new Intl.DateTimeFormat('pt-AO', {
    timeZone: 'Africa/Luanda',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);

  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat('pt-AO', {
    timeZone: 'Africa/Luanda',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(value));
}

export default function ShiftDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const shiftQuery = useShiftDetailsQuery(id);
  const mySignupsQuery = useMyShiftSignupsQuery();
  const signupMutation = useSignupForShiftMutation();
  const cancelMutation = useCancelShiftSignupMutation();
  const shift = shiftQuery.data;

  const mySignup = useMemo(
    () => mySignupsQuery.data?.find(
      (signup) => signup.shift?.id === id && signup.status === 'active',
    ),
    [mySignupsQuery.data, id],
  );

  if (shiftQuery.isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950 px-4" edges={['top']}>
        <View className="flex-row items-center py-3">
          <Pressable onPress={() => router.back()} className="mr-2 h-11 w-11 items-center justify-center rounded-full">
            <ArrowLeftIcon size={23} color="#0F172A" />
          </Pressable>
          <Text className="text-lg font-semibold text-slate-900 dark:text-slate-100">Detalhes do turno</Text>
        </View>
        <View className="rounded-xl border border-slate-200 bg-white dark:bg-slate-900 p-5">
          <Text className="text-sm text-slate-500 dark:text-slate-400">A carregar os dados do turno...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (shiftQuery.isError || !shift) {
    return (
      <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950 px-4" edges={['top']}>
        <View className="flex-row items-center py-3">
          <Pressable
            onPress={() => router.back()}
            className="mr-2 h-11 w-11 items-center justify-center rounded-full active:bg-slate-100 dark:bg-slate-800"
            accessibilityLabel="Voltar para a escala"
          >
            <ArrowLeftIcon size={23} color="#0F172A" />
          </Pressable>
          <Text className="text-lg font-semibold text-slate-900 dark:text-slate-100">Detalhes do turno</Text>
        </View>
        <EmptyState
          title="Turno não encontrado"
          description={shiftQuery.error instanceof Error ? shiftQuery.error.message : 'Este turno pode ter sido removido ou já não está disponível.'}
          action={{ label: 'Voltar à agenda', onPress: () => router.back() }}
        />
      </SafeAreaView>
    );
  }

  const publisherCount = shift.signupCount;
  const vacancies = Math.max(shift.max_participants - publisherCount, 0);
  const isCancelled = shift.status === 'cancelled';
  const isClosed = shift.status === 'closed';
  const isPast = new Date(shift.ends_at).getTime() <= Date.now();
  const canJoin = !isCancelled && !isClosed && !isPast && vacancies > 0 && !mySignup;
  const status = isCancelled
    ? 'Cancelado'
    : isPast
      ? 'Concluído'
      : isClosed
        ? 'Inscrições encerradas'
        : vacancies === 0
          ? 'Completo'
          : 'Com vagas';

  const handleSignup = () => {
    Alert.alert(
      'Confirmar inscrição',
      'Queres inscrever-te neste turno?',
      [
        { text: 'Voltar', style: 'cancel' },
        {
          text: 'Inscrever-me',
          onPress: () => signupMutation.mutate(shift.id, {
            onError: (error) => Alert.alert('Não foi possível inscrever', error.message),
            onSuccess: () => Alert.alert('Inscrição confirmada', 'A tua participação foi registada.'),
          }),
        },
      ],
    );
  };

  const handleCancelSignup = () => {
    if (!mySignup) return;
    Alert.alert(
      'Cancelar inscrição',
      'Tens a certeza de que pretendes cancelar a tua participação neste turno?',
      [
        { text: 'Manter inscrição', style: 'cancel' },
        {
          text: 'Cancelar inscrição',
          style: 'destructive',
          onPress: () => cancelMutation.mutate(mySignup.id, {
            onError: (error) => Alert.alert('Não foi possível cancelar', error.message),
            onSuccess: () => Alert.alert('Inscrição cancelada', 'A tua participação foi cancelada.'),
          }),
        },
      ],
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950" edges={['top']}>
      <View className="flex-row items-center border-b border-slate-200 bg-white dark:bg-slate-900 px-4 py-3">
        <Pressable
          onPress={() => router.back()}
          className="mr-2 h-11 w-11 items-center justify-center rounded-full active:bg-slate-100 dark:bg-slate-800"
          accessibilityLabel="Voltar para a escala"
        >
          <ArrowLeftIcon size={23} color="#0F172A" />
        </Pressable>
        <Text className="text-lg font-semibold text-slate-900 dark:text-slate-100">Detalhes do turno</Text>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="rounded-xl border border-slate-200 bg-white dark:bg-slate-900 p-4">
          <View className="flex-row items-center">
            <View className="mr-3 h-11 w-11 items-center justify-center rounded-lg bg-blue-50">
              <CalendarBlankIcon size={24} color="#2563EB" />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-medium text-slate-500 dark:text-slate-400">{formatDate(shift.starts_at)}</Text>
              <Text className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
                {formatTime(shift.starts_at)} – {formatTime(shift.ends_at)}
              </Text>
            </View>
          </View>

          <View className="mt-4 flex-row border-t border-slate-200 dark:border-slate-800 pt-3">
            <MapPinIcon size={21} color="#2563EB" />
            <View className="ml-2 flex-1">
              <Text className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {shift.service_point?.name ?? 'Local de serviço'}
              </Text>
              <Text className="mt-1 text-sm leading-5 text-slate-500 dark:text-slate-400">
                {shift.service_point?.service_address || 'Morada não indicada'}
              </Text>
            </View>
          </View>

          <View className="mt-4 flex-row items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-3">
            <Text className="text-sm text-slate-500 dark:text-slate-400">Estado do turno</Text>
            <View className={`rounded-full px-3 py-1.5 ${isCancelled ? 'bg-red-100' : vacancies === 0 ? 'bg-slate-100 dark:bg-slate-800' : 'bg-blue-50'}`}>
              <Text className={`text-xs font-semibold ${isCancelled ? 'text-red-700' : vacancies === 0 ? 'text-slate-700 dark:text-slate-300' : 'text-blue-700'}`}>
                {status}
              </Text>
            </View>
          </View>
        </View>

        <View className="mt-4 rounded-xl border border-slate-200 bg-white dark:bg-slate-900 p-4">
          <View className="mb-3 flex-row items-center justify-between">
            <View className="flex-row items-center">
              <UsersThreeIcon size={21} color="#2563EB" />
              <Text className="ml-2 text-base font-semibold text-slate-900 dark:text-slate-100">
                Publicadores inscritos
              </Text>
            </View>
            <Text className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {publisherCount} / {shift.max_participants}
            </Text>
          </View>

          {shift.signups.length > 0 ? (
            shift.signups.map((signup) => {
              const publisher = signup.full_name ?? 'Publicador';
              return (
                <View
                  key={signup.id}
                  className="flex-row items-center border-b border-slate-100 py-3 last:border-b-0"
                >
                  <View className="h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                    <Text className="text-xs font-bold text-blue-900">
                      {publisher.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase()}
                    </Text>
                  </View>
                  <Text className="ml-3 flex-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                    {publisher}
                  </Text>
                </View>
              );
            })
          ) : (
            <Text className="py-2 text-sm leading-5 text-slate-500 dark:text-slate-400">
              {publisherCount > 0
                ? 'As inscrições estão registadas, mas não foi possível apresentar os nomes.'
                : 'Ainda não há publicadores inscritos neste turno.'}
            </Text>
          )}

          <View className="mt-3 border-t border-slate-200 dark:border-slate-800 pt-3">
            <Text className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {vacancies === 0 ? 'Não há vagas disponíveis.' : `Vagas disponíveis: ${vacancies}`}
            </Text>
          </View>
        </View>

        {shift.service_point?.pickup_address ? (
          <View className="mt-4 rounded-xl border border-slate-200 bg-white dark:bg-slate-900 p-4">
            <Text className="text-base font-semibold text-slate-900 dark:text-slate-100">Local de recolha do carrinho</Text>
            <View className="mt-3 flex-row">
              <MapPinIcon size={21} color="#2563EB" />
              <Text className="ml-2 flex-1 text-sm leading-5 text-slate-600 dark:text-slate-300">
                {shift.service_point.pickup_address}
              </Text>
            </View>
          </View>
        ) : null}

        {shift.service_point?.notes ? (
          <View className="mt-4 rounded-xl border border-slate-200 bg-white dark:bg-slate-900 p-4">
            <Text className="text-base font-semibold text-slate-900 dark:text-slate-100">Orientações do local</Text>
            <Text className="mt-2 text-sm leading-5 text-slate-600 dark:text-slate-300">{shift.service_point.notes}</Text>
          </View>
        ) : null}

        {shift.notes ? (
          <View className="mt-4 rounded-xl border border-slate-200 bg-white dark:bg-slate-900 p-4">
            <Text className="text-base font-semibold text-slate-900 dark:text-slate-100">Instruções do turno</Text>
            <Text className="mt-2 text-sm leading-5 text-slate-600 dark:text-slate-300">{shift.notes}</Text>
          </View>
        ) : null}

        {mySignup ? (
          <Pressable
            disabled={cancelMutation.isPending}
            onPress={handleCancelSignup}
            className="mt-5 min-h-12 items-center justify-center rounded-lg border border-red-200 bg-white dark:bg-slate-900 px-4"
          >
            <Text className="text-sm font-semibold text-red-700">
              {cancelMutation.isPending ? 'A cancelar...' : 'Cancelar a minha inscrição'}
            </Text>
          </Pressable>
        ) : canJoin ? (
          <Pressable
            disabled={signupMutation.isPending || mySignupsQuery.isLoading}
            onPress={handleSignup}
            className="mt-5 min-h-12 items-center justify-center rounded-lg bg-blue-600 px-4"
          >
            <Text className="text-sm font-semibold text-white">
              {signupMutation.isPending ? 'A inscrever...' : 'Inscrever-me neste turno'}
            </Text>
          </Pressable>
        ) : (
          <View className="mt-5 flex-row items-start rounded-xl border border-amber-200 bg-amber-50 p-4">
            <WarningCircleIcon size={21} color="#92400E" />
            <Text className="ml-2 flex-1 text-sm leading-5 text-amber-900">
              {isCancelled
                ? 'Este turno foi cancelado. Não é possível efectuar inscrições.'
                : isPast
                  ? 'Este turno já terminou.'
                  : isClosed
                    ? 'As inscrições para este turno foram encerradas.'
                    : vacancies === 0
                      ? 'Este turno já não tem vagas disponíveis.'
                      : 'Não foi possível confirmar o estado da tua inscrição. Tenta novamente.'}
            </Text>
          </View>
        )}

        {mySignupsQuery.isError ? (
          <Text className="mt-3 text-xs text-red-600">
            Não foi possível verificar a tua inscrição: {mySignupsQuery.error.message}
          </Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
