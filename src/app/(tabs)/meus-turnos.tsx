import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeftIcon, CalendarXIcon, CheckCircleIcon, CheckCircleFilledIcon,
  ClockCounterClockwiseIcon, MagnifyingGlassIcon, UserCircleIcon,
} from 'phosphor-react-native';

type TabKey = 'upcoming' | 'past' | 'cancelled';

const tabs: { key: TabKey; label: string }[] = [
  { key: 'upcoming', label: 'Próximos (2)' },
  { key: 'past', label: 'Passados (1)' },
  { key: 'cancelled', label: 'Cancelados' },
];

function StatusPill({ label, tone }: { label: string; tone: 'success' | 'warning' | 'neutral' }) {
  const palette = tone === 'success'
    ? { bg: '#DCFCE7', fg: '#166534' }
    : tone === 'warning'
      ? { bg: '#FEF3C7', fg: '#92400E' }
      : { bg: '#F1F5F9', fg: '#334155' };
  return (
    <View className="flex-row items-center gap-1 rounded-full px-2.5 py-1" style={{ backgroundColor: palette.bg }}>
      {tone === 'success' ? <CheckCircleIcon size={14} color={palette.fg} /> : tone === 'warning' ? <UserCircleIcon size={14} color={palette.fg} /> : <ClockCounterClockwiseIcon size={14} color={palette.fg} />}
      <Text className="text-[10px] font-semibold" style={{ color: palette.fg }}>{label}</Text>
    </View>
  );
}

function ShiftCard({
  date, time, place, partner, status, onPress,
}: {
  date: string; time: string; place: string; partner: string;
  status: 'confirmed' | 'waiting' | 'completed'; onPress?: () => void;
}) {
  const content = (
    <View className="gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <View className="flex-row items-center justify-between gap-2">
        <Text className={`flex-1 text-xs font-semibold ${status === 'confirmed' ? 'text-blue-600' : 'text-slate-500'}`}>{date}</Text>
        <StatusPill
          label={status === 'confirmed' ? 'Confirmado' : status === 'waiting' ? 'A aguardar parceiro' : 'Concluído'}
          tone={status === 'confirmed' ? 'success' : status === 'waiting' ? 'warning' : 'neutral'}
        />
      </View>
      <View>
        <Text className="text-sm font-semibold leading-5 text-slate-900">{time} · {place}</Text>
        <Text className="mt-1 text-sm text-slate-500">
          {status === 'waiting' ? '1/2 vagas preenchidas' : `Parceiro: ${partner}`}
        </Text>
      </View>
      {onPress ? <Text className="text-xs font-semibold text-blue-600">Ver detalhes do turno</Text> : null}
    </View>
  );
  if (!onPress) return content;
  return <Pressable onPress={onPress} accessibilityRole="button">{content}</Pressable>;
}

export default function MyShiftsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>('upcoming');

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <View className="border-b border-slate-200 bg-white px-4 pb-3 pt-3">
        <View className="mb-3 flex-row items-center gap-2">
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Voltar ao perfil" className="-ml-2 h-11 w-11 items-center justify-center rounded-full active:bg-slate-100">
            <ArrowLeftIcon size={24} color="#0F172A" />
          </Pressable>
          <Text className="text-lg font-semibold text-slate-900">Meus turnos</Text>
        </View>
        <View className="flex-row gap-1 rounded-lg bg-slate-100 p-1">
          {tabs.map(tab => {
            const active = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                className={`min-h-10 flex-1 items-center justify-center rounded-md px-1 ${active ? 'border border-slate-200 bg-white' : ''}`}
              >
                <Text className={`text-[11px] font-semibold ${active ? 'text-slate-900' : 'text-slate-500'}`}>{tab.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 28, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'upcoming' && (
          <>
            <ShiftCard
              date="Hoje · Ter, 08 Dez"
              time="08:00 – 10:00"
              place="Praça da Independência"
              partner="Ana Paula"
              status="confirmed"
              onPress={() => router.push({ pathname: '/turno/[id]', params: { id: 'demo' } })}
            />
            <ShiftCard
              date="Sex, 11 Dez"
              time="14:00 – 16:00"
              place="Marginal de Luanda"
              partner=""
              status="waiting"
              onPress={() => router.push({ pathname: '/turno/[id]', params: { id: 'demo' } })}
            />
          </>
        )}

        {activeTab === 'past' && (
          <ShiftCard
            date="Sáb, 05 Dez"
            time="09:00 – 11:00"
            place="Largo do Kinaxixi"
            partner="Pedro Manuel"
            status="completed"
          />
        )}

        {activeTab === 'cancelled' && (
          <View className="items-center gap-4 rounded-xl border border-slate-200 bg-white px-5 py-12">
            <View className="h-14 w-14 items-center justify-center rounded-full bg-blue-50">
              <CalendarXIcon size={29} color="#2563EB" />
            </View>
            <View className="items-center gap-1">
              <Text className="text-base font-semibold text-slate-900">Sem turnos cancelados</Text>
              <Text className="text-center text-sm leading-5 text-slate-500">Ainda não se inscreveu nem cancelou nenhum turno nesta categoria.</Text>
            </View>
            <Pressable onPress={() => router.push('/agenda')} className="min-h-12 items-center justify-center rounded-lg bg-blue-600 px-5 py-3 active:bg-blue-800">
              <Text className="text-sm font-semibold text-white">Explorar escala</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
