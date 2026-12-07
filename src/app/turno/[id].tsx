import { Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeftIcon,
  CalendarBlankIcon,
  MapPinIcon,
  UsersThreeIcon,
  WarningCircleIcon,
} from 'phosphor-react-native';
import { useShiftStore } from '../../features/coordenador/turnos/turnos-store';
import { useLocationStore } from '../../features/coordenador/locais/locais-store';
import { EmptyState } from '../../components/states/InterfaceStates';

function formatDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) return value;

  const date = new Date(year, month - 1, day, 12);
  const formatted = date.toLocaleDateString('pt-AO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export default function ShiftDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const shift = useShiftStore((state) => state.shifts.find((item) => item.id === id));
  const locations = useLocationStore((state) => state.locations);
  const location = shift?.placeId
    ? locations.find((item) => item.id === shift.placeId)
    : undefined;

  if (!shift) {
    return (
      <SafeAreaView className="flex-1 bg-slate-50 px-4" edges={['top']}>
        <View className="flex-row items-center py-3">
          <Pressable
            onPress={() => router.back()}
            className="mr-2 h-11 w-11 items-center justify-center rounded-full active:bg-slate-100"
            accessibilityLabel="Voltar para a escala"
          >
            <ArrowLeftIcon size={23} color="#0F172A" />
          </Pressable>
          <Text className="text-lg font-semibold text-slate-900">Detalhes do turno</Text>
        </View>
        <EmptyState
          title="Turno não encontrado"
          description="Este turno pode ter sido removido ou já não está disponível nesta escala."
          action={{ label: 'Voltar à agenda', onPress: () => router.back() }}
        />
      </SafeAreaView>
    );
  }

  const publisherCount = shift.publishers.length;
  const vacancies = Math.max(shift.capacity - publisherCount, 0);
  const status = shift.cancelled
    ? 'Cancelado'
    : vacancies === 0
      ? 'Completo'
      : 'Inscrições por confirmar';

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <View className="flex-row items-center border-b border-slate-200 bg-white px-4 py-3">
        <Pressable
          onPress={() => router.back()}
          className="mr-2 h-11 w-11 items-center justify-center rounded-full active:bg-slate-100"
          accessibilityLabel="Voltar para a escala"
        >
          <ArrowLeftIcon size={23} color="#0F172A" />
        </Pressable>
        <Text className="text-lg font-semibold text-slate-900">Detalhes do turno</Text>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="rounded-xl border border-slate-200 bg-white p-4">
          <View className="flex-row items-center">
            <View className="mr-3 h-11 w-11 items-center justify-center rounded-lg bg-blue-50">
              <CalendarBlankIcon size={24} color="#2563EB" />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-medium text-slate-500">{formatDate(shift.date)}</Text>
              <Text className="mt-1 text-xl font-bold text-slate-900">
                {shift.start} – {shift.end}
              </Text>
            </View>
          </View>

          <View className="mt-4 flex-row border-t border-slate-200 pt-3">
            <MapPinIcon size={21} color="#2563EB" />
            <View className="ml-2 flex-1">
              <Text className="text-base font-semibold text-slate-900">
                {location?.name ?? shift.place}
              </Text>
              <Text className="mt-1 text-sm leading-5 text-slate-500">
                {location?.address || 'Morada não indicada'}
              </Text>
            </View>
          </View>

          <View className="mt-4 flex-row items-center justify-between border-t border-slate-200 pt-3">
            <Text className="text-sm text-slate-500">Estado do turno</Text>
            <View className={`rounded-full px-3 py-1.5 ${shift.cancelled ? 'bg-red-100' : vacancies === 0 ? 'bg-slate-100' : 'bg-blue-50'}`}>
              <Text className={`text-xs font-semibold ${shift.cancelled ? 'text-red-700' : vacancies === 0 ? 'text-slate-700' : 'text-blue-700'}`}>
                {status}
              </Text>
            </View>
          </View>
        </View>

        <View className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
          <View className="mb-3 flex-row items-center justify-between">
            <View className="flex-row items-center">
              <UsersThreeIcon size={21} color="#2563EB" />
              <Text className="ml-2 text-base font-semibold text-slate-900">
                Publicadores inscritos
              </Text>
            </View>
            <Text className="text-xs font-medium text-slate-500">
              {publisherCount} / {shift.capacity}
            </Text>
          </View>

          {shift.publishers.length > 0 ? (
            shift.publishers.map((publisher, index) => (
              <View
                key={`${shift.id}-${publisher}-${index}`}
                className="flex-row items-center border-b border-slate-100 py-3 last:border-b-0"
              >
                <View className="h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                  <Text className="text-xs font-bold text-blue-900">
                    {publisher
                      .trim()
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((part) => part.charAt(0))
                      .join('')
                      .toUpperCase()}
                  </Text>
                </View>
                <Text className="ml-3 flex-1 text-sm font-medium text-slate-900">
                  {publisher}
                </Text>
              </View>
            ))
          ) : (
            <Text className="py-2 text-sm leading-5 text-slate-500">
              Ainda não há publicadores inscritos neste turno.
            </Text>
          )}

          <View className="mt-3 border-t border-slate-200 pt-3">
            <Text className="text-sm font-medium text-slate-700">
              {vacancies === 0
                ? 'Não há vagas disponíveis.'
                : `Vagas disponíveis: ${vacancies}`}
            </Text>
          </View>
        </View>

        {location?.pickup ? (
          <View className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
            <Text className="text-base font-semibold text-slate-900">
              Local de recolha do carrinho
            </Text>
            <View className="mt-3 flex-row">
              <MapPinIcon size={21} color="#2563EB" />
              <Text className="ml-2 flex-1 text-sm leading-5 text-slate-600">
                {location.pickup}
              </Text>
            </View>
          </View>
        ) : null}

        {location?.instructions ? (
          <View className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
            <Text className="text-base font-semibold text-slate-900">
              Orientações do local
            </Text>
            <Text className="mt-2 text-sm leading-5 text-slate-600">
              {location.instructions}
            </Text>
          </View>
        ) : null}

        {shift.instructions ? (
          <View className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
            <Text className="text-base font-semibold text-slate-900">
              Instruções do turno
            </Text>
            <Text className="mt-2 text-sm leading-5 text-slate-600">
              {shift.instructions}
            </Text>
          </View>
        ) : null}

        <View className="mt-5 flex-row items-start rounded-xl border border-amber-200 bg-amber-50 p-4">
          <WarningCircleIcon size={21} color="#92400E" />
          <Text className="ml-2 flex-1 text-sm leading-5 text-amber-900">
            {shift.cancelled
              ? 'Este turno foi cancelado pelo Coordenador. Não é possível efectuar inscrições.'
              : 'As inscrições e os cancelamentos serão activados quando a aplicação estiver ligada ao serviço de escala. Por enquanto, esta tela apresenta os dados publicados no dispositivo.'}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
