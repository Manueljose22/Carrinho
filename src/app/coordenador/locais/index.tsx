import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeftIcon, MapPinIcon, PlusIcon, PencilSimpleIcon, PauseCircleIcon, PlayCircleIcon } from 'phosphor-react-native';
import { useLocationsQuery, useSetLocationActiveMutation } from '../../../features/coordenador/locais/hooks/locais-hooks';

export default function ManageLocationsScreen() {
  const router = useRouter();
  const { data: locations = [], isLoading: loading, isError, error, refetch } = useLocationsQuery();
  const setLocationActive = useSetLocationActiveMutation();

  const confirmToggle = (id: string, name: string, active: boolean) => {
    Alert.alert(
      active ? 'Pausar ponto de serviço' : 'Activar ponto de serviço',
      active
        ? `“${name}” deixará de estar disponível para novos turnos. Os turnos já criados serão mantidos.`
        : `“${name}” ficará disponível para novos turnos.`,
      [
        { text: 'Voltar', style: 'cancel' },
        {
          text: active ? 'Pausar' : 'Activar',
          onPress: () => {
            setLocationActive.mutate({ id, isActive: !active }, {
              onError: (mutationError) => Alert.alert('Não foi possível actualizar', mutationError instanceof Error ? mutationError.message : 'Tente novamente.'),
            });
          },
        },
      ],
    );
  };

  const activeCount = locations.filter((location) => location.active).length;

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950" edges={['top']}>
      <View className="flex-row items-center border-b border-slate-200 bg-white dark:bg-slate-900 px-4 py-3">
        <Pressable onPress={() => router.back()} className="mr-2 h-10 w-10 items-center justify-center rounded-full active:bg-slate-100 dark:bg-slate-800">
          <ArrowLeftIcon size={22} color="#0F172A" />
        </Pressable>
        <View className="flex-1">
          <Text className="text-xl font-bold text-slate-900 dark:text-slate-100">Pontos de serviço</Text>
          <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{activeCount} activos · {locations.length} no total</Text>
        </View>
        <Pressable onPress={() => router.push('/coordenador/locais/novo' as never)} className="h-10 w-10 items-center justify-center rounded-xl bg-blue-600 active:bg-blue-700">
          <PlusIcon size={21} color="#FFFFFF" weight="bold" />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 36 }} showsVerticalScrollIndicator={false}>
        <View className="mb-4 rounded-xl bg-blue-50 p-4">
          <Text className="text-sm font-semibold text-blue-900">Locais de serviço</Text>
          <Text className="mt-1 text-sm leading-5 text-blue-800">Gira os pontos onde os carrinhos ficam disponíveis. Locais pausados não poderão ser seleccionados em novos turnos.</Text>
        </View>

        {loading && locations.length === 0 ? (
          <View className="items-center py-12">
            <ActivityIndicator size="large" color="#2563EB" />
            <Text className="mt-3 text-sm text-slate-500 dark:text-slate-400">A carregar pontos de serviço...</Text>
          </View>
        ) : null}

        {!loading && !isError ? locations.map((location) => (
          <View key={location.id} className="mb-3 rounded-xl border border-slate-200 bg-white dark:bg-slate-900 p-4">
            <View className="flex-row items-start gap-3">
              <View className="h-11 w-11 items-center justify-center rounded-xl bg-blue-50">
                <MapPinIcon size={23} color="#2563EB" weight="duotone" />
              </View>

              <View className="min-w-0 flex-1">
                <Text className="text-base font-bold text-slate-900 dark:text-slate-100">{location.name}</Text>
                <Text className="mt-1 text-sm text-slate-500 dark:text-slate-400">{location.address}</Text>
                <View className={`mt-2 self-start rounded-full px-2.5 py-1 ${location.active ? 'bg-emerald-50' : 'bg-slate-100 dark:bg-slate-800'}`}>
                  <Text className={`text-xs font-semibold ${location.active ? 'text-emerald-700' : 'text-slate-600 dark:text-slate-300'}`}>{location.active ? 'Activo' : 'Pausado'}</Text>
                </View>
              </View>
            </View>

            <View className="mt-4 rounded-lg bg-slate-50 dark:bg-slate-950 p-3">
              <Text className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Recolha do carrinho</Text>
              <Text className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-300">{location.pickup}</Text>
              {location.instructions ? <Text className="mt-2 text-sm leading-5 text-slate-500 dark:text-slate-400">{location.instructions}</Text> : null}
            </View>

            <View className="mt-3 flex-row gap-2">
              <Pressable onPress={() => router.push(`/coordenador/locais/${location.id}` as never)} className="min-h-10 flex-1 flex-row items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-3">
                <PencilSimpleIcon size={16} color="#475569" />
                <Text className="text-xs font-semibold text-slate-700 dark:text-slate-300">Editar</Text>
              </Pressable>

              <Pressable onPress={() => confirmToggle(location.id, location.name, location.active)} className={`min-h-10 flex-1 flex-row items-center justify-center gap-1.5 rounded-lg px-3 ${location.active ? 'bg-amber-50' : 'bg-emerald-50'}`}>
                {location.active ? <PauseCircleIcon size={17} color="#B45309" /> : <PlayCircleIcon size={17} color="#047857" />}
                <Text className={`text-xs font-semibold ${location.active ? 'text-amber-800' : 'text-emerald-700'}`}>{location.active ? 'Pausar' : 'Activar'}</Text>
              </Pressable>
            </View>
          </View>
        )) : null}

        {isError ? <View className="rounded-xl border border-red-200 bg-red-50 p-4"><Text className="text-sm text-red-800">{error instanceof Error ? error.message : 'Não foi possível carregar os locais.'}</Text><Pressable onPress={() => void refetch()} className="mt-3 self-start rounded-lg bg-white dark:bg-slate-900 px-3 py-2"><Text className="text-sm font-semibold text-blue-700">Tentar novamente</Text></Pressable></View> : null}

        {!loading && !isError && locations.length === 0 ? (
          <View className="items-center rounded-xl border border-slate-200 bg-white dark:bg-slate-900 px-6 py-10">
            <MapPinIcon size={32} color="#94A3B8" />
            <Text className="mt-3 text-base font-semibold text-slate-800 dark:text-slate-200">Ainda não há locais</Text>
            <Text className="mt-1 text-center text-sm text-slate-500 dark:text-slate-400">Adicione o primeiro ponto de serviço.</Text>
          </View>
        ) : null}
      </ScrollView>

      <Pressable onPress={() => router.push('/coordenador/locais/novo' as never)} className="mx-4 mb-3 min-h-12 flex-row items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 active:bg-blue-700">
        <PlusIcon size={19} color="#FFFFFF" weight="bold" />
        <Text className="text-sm font-bold text-white">Adicionar ponto de serviço</Text>
      </Pressable>
    </SafeAreaView>
  );
}
