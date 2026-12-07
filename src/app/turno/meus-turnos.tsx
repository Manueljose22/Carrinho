import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeftIcon,
  CalendarCheckIcon,
  CalendarXIcon,
  ClockCounterClockwiseIcon,
} from 'phosphor-react-native';
import { EmptyState } from '../../components/states/InterfaceStates';

type TabKey = 'upcoming' | 'past' | 'cancelled';

const tabs: { key: TabKey; label: string }[] = [
  { key: 'upcoming', label: 'Próximos' },
  { key: 'past', label: 'Passados' },
  { key: 'cancelled', label: 'Cancelados' },
];

const emptyContent: Record<TabKey, { title: string; description: string; icon: 'calendar' | 'history' | 'cancelled' }> = {
  upcoming: {
    title: 'Sem inscrições próximas',
    description: 'Quando se inscrever num turno, ele aparecerá aqui com a data, o horário e o local.',
    icon: 'calendar',
  },
  past: {
    title: 'Sem turnos anteriores',
    description: 'Os turnos em que participou serão apresentados aqui depois de concluídos.',
    icon: 'history',
  },
  cancelled: {
    title: 'Sem inscrições canceladas',
    description: 'As inscrições que forem canceladas ficarão disponíveis nesta secção.',
    icon: 'cancelled',
  },
};

export default function MyShiftsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>('upcoming');
  const content = emptyContent[activeTab];
  const icon = content.icon === 'history'
    ? <ClockCounterClockwiseIcon size={27} color="#2563EB" />
    : content.icon === 'cancelled'
      ? <CalendarXIcon size={27} color="#2563EB" />
      : <CalendarCheckIcon size={27} color="#2563EB" />;

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <View className="border-b border-slate-200 bg-white px-4 pb-3 pt-3">
        <View className="mb-3 flex-row items-center gap-2">
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Voltar ao perfil"
            className="-ml-2 h-11 w-11 items-center justify-center rounded-full active:bg-slate-100"
          >
            <ArrowLeftIcon size={24} color="#0F172A" />
          </Pressable>
          <Text className="text-lg font-semibold text-slate-900">Meus turnos</Text>
        </View>

        <View className="flex-row gap-1 rounded-lg bg-slate-100 p-1">
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                className={`min-h-10 flex-1 items-center justify-center rounded-md px-1 ${active ? 'border border-slate-200 bg-white' : ''}`}
              >
                <Text className={`text-xs font-semibold ${active ? 'text-slate-900' : 'text-slate-500'}`}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="flex-1 justify-center px-4 py-6">
        <EmptyState
          title={content.title}
          description={content.description}
          icon={icon}
          action={{
            label: 'Explorar escala',
            onPress: () => router.push('/agenda'),
          }}
        />
        <View className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <Text className="text-sm leading-5 text-amber-900">
            O histórico pessoal de inscrições será activado quando a autenticação e o serviço de inscrições estiverem ligados à base de dados. Esta secção ainda não consulta inscrições reais.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
