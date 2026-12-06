import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  CaretLeftIcon,
  CaretRightIcon,
  CheckCircleIcon,
  ClockIcon,
  UsersIcon,
  UserPlusIcon,
  CalendarBlankIcon,
  CheckCircle,
  XCircleIcon,
} from 'phosphor-react-native';
import { colors } from '../../constants/Colors';

type ShiftStatus = 'needsPartner' | 'available' | 'full' | 'cancelled' | 'done';

type Shift = {
  start: string;
  end: string;
  place: string;
  people: string;
  status: ShiftStatus;
  note?: string;
};

const sampleShifts: Shift[] = [
  {
    start: '10:00',
    end: '12:00',
    place: 'Largo do Kinaxixi',
    people: 'João Baptista',
    status: 'needsPartner',
  },
  {
    start: '14:00',
    end: '16:00',
    place: 'Marginal de Luanda',
    people: 'Sem publicadores inscritos',
    status: 'available',
  },
  {
    start: '08:00',
    end: '10:00',
    place: 'Praça da Independência',
    people: 'Mateus Domingos, Ana Paula',
    status: 'full',
  },
  {
    start: '16:00',
    end: '18:00',
    place: 'Largo 1.º de Maio',
    people: 'Cancelado devido a evento público na praça',
    status: 'cancelled',
  },
  {
    start: '06:30',
    end: '08:00',
    place: 'Terminal da Mutamba',
    people: 'Rosa Mendes, Pedro Manuel',
    status: 'done',
  },
];

const statusInfo: Record<ShiftStatus, { label: string; bg: string; fg: string }> = {
  needsPartner: { label: '1 parceiro necessário', bg: colors.warningContainer, fg: '#92400E' },
  available: { label: 'Disponível', bg: colors.successContainer, fg: '#166534' },
  full: { label: 'Completo', bg: colors.surfaceSubtle, fg: colors.onSurface ?? '#0F172A' },
  cancelled: { label: 'Cancelado', bg: colors.errorContainer, fg: '#991B1B' },
  done: { label: 'Concluído', bg: colors.surfaceSubtle, fg: '#64748B' },
};

const weekDayNames = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const monthNames = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

function startOfWeek(date: Date) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  result.setDate(result.getDate() - ((result.getDay() + 6) % 7));
  return result;
}

function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function formatShortDate(date: Date) {
  return String(date.getDate()).padStart(2, '0');
}

export default function AgendaScreen() {
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState(1);

  const weekStart = useMemo(() => {
    const current = startOfWeek(new Date());
    current.setDate(current.getDate() + weekOffset * 7);
    return current;
  }, [weekOffset]);

  const weekDates = useMemo(
    () => weekDayNames.map((_, index) => addDays(weekStart, index)),
    [weekStart],
  );

  const selectedDate = weekDates[selectedDay];
  const isSampleTuesday = selectedDate.getDay() === 2;
  const shifts = isSampleTuesday ? sampleShifts : [];

  const rangeLabel = `${formatShortDate(weekDates[0])} – ${formatShortDate(weekDates[6])} ${monthNames[weekDates[6].getMonth()].slice(0, 3)}`;

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <View className="border-b border-slate-200 bg-white px-4 pt-3 pb-3">
        <View className="mb-3 flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-xl font-bold text-slate-900">Escala semanal</Text>
            <Text className="mt-1 text-xs font-semibold text-blue-600">
              {weekOffset === 0 ? 'Esta semana' : weekOffset === 1 ? 'Próxima semana' : weekOffset === -1 ? 'Semana anterior' : 'Semana'} · {rangeLabel}
            </Text>
          </View>
          <View className="flex-row gap-1">
            <Pressable
              accessibilityLabel="Semana anterior"
              onPress={() => setWeekOffset(value => value - 1)}
              className="h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white active:bg-slate-100"
            >
              <CaretLeftIcon size={21} color="#0F172A" />
            </Pressable>
            <Pressable
              accessibilityLabel="Próxima semana"
              onPress={() => setWeekOffset(value => value + 1)}
              className="h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white active:bg-slate-100"
            >
              <CaretRightIcon size={21} color="#0F172A" />
            </Pressable>
          </View>
        </View>

        <View className="flex-row gap-1">
          {weekDates.map((date, index) => {
            const active = selectedDay === index;
            return (
              <Pressable
                key={date.toISOString()}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => setSelectedDay(index)}
                className={`min-h-[52px] flex-1 items-center justify-center rounded-lg ${active ? 'bg-blue-600' : 'bg-transparent'}`}
              >
                <Text className={`text-[11px] ${active ? 'text-white' : 'text-slate-500'}`}>
                  {weekDayNames[index]}
                </Text>
                <Text className={`mt-1 text-xs font-semibold ${active ? 'text-white' : 'text-slate-800'}`}>
                  {formatShortDate(date)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 28 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-4 flex-row items-center justify-between">
          <Text className="flex-1 text-base font-semibold text-slate-900">
            {weekDayNames[selectedDay] === 'Ter' ? 'Terça' :
              ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'][selectedDay]}, {formatShortDate(selectedDate)} {monthNames[selectedDate.getMonth()]}
          </Text>
          <Text className="ml-2 text-xs text-slate-500">{shifts.length} turnos</Text>
        </View>

        {shifts.length ? (
          <View className="gap-4">
            {shifts.map((shift, index) => {
              const status = statusInfo[shift.status];
              const muted = shift.status === 'cancelled' || shift.status === 'done';
              const actionLabel =
                shift.status === 'needsPartner' ? 'Juntar-se a este turno' :
                shift.status === 'available' ? 'Inscrever-se' : 'Ver detalhes';
              const StatusIcon =
                shift.status === 'needsPartner' ? UserPlusIcon :
                shift.status === 'available' ? CheckCircleIcon :
                shift.status === 'cancelled' ? XCircleIcon :
                shift.status === 'done' ? CheckCircle : UsersIcon;

              return (
                <View key={`${shift.start}-${index}`} className="rounded-xl border border-slate-200 bg-white p-4">
                  <View className="mb-3 flex-row items-center justify-between gap-2">
                    <View className="flex-row items-center gap-2">
                      <ClockIcon size={20} color={muted ? '#94A3B8' : colors.primary} />
                      <Text className={`text-base font-semibold tabular-nums ${muted ? 'text-slate-500' : 'text-slate-900'}`}>
                        {shift.start} – {shift.end}
                      </Text>
                    </View>
                    <View className="max-w-[58%] flex-row items-center gap-1 rounded-full px-2.5 py-1" style={{ backgroundColor: status.bg }}>
                      <StatusIcon size={14} color={status.fg} />
                      <Text className="shrink text-[10px] font-semibold" style={{ color: status.fg }}>
                        {status.label}
                      </Text>
                    </View>
                  </View>

                  <Text className={`text-base font-medium ${muted ? 'text-slate-500' : 'text-slate-900'}`}>
                    {shift.place}
                  </Text>
                  <Text className="mt-1 text-sm leading-5 text-slate-500">
                    {shift.people}
                    {shift.status === 'needsPartner' ? ' · 1/2 vagas' :
                      shift.status === 'available' ? ' · 0/2 vagas' :
                      shift.status === 'full' ? ' · 2/2 vagas' : ''}
                  </Text>

                  {shift.status !== 'cancelled' && shift.status !== 'done' && (
                    <Pressable
                      onPress={() => Alert.alert(
                        actionLabel,
                        'Os turnos apresentados são dados de demonstração. A inscrição será ligada à escala real quando a integração estiver pronta.',
                      )}
                      className={`mt-4 min-h-12 items-center justify-center rounded-lg px-4 ${shift.status === 'needsPartner' ? 'bg-blue-600' : shift.status === 'available' ? 'border border-slate-300 bg-white' : 'bg-slate-100'}`}
                    >
                      <Text className={`text-sm font-semibold ${shift.status === 'needsPartner' ? 'text-white' : shift.status === 'available' ? 'text-blue-600' : 'text-slate-700'}`}>
                        {actionLabel}
                      </Text>
                    </Pressable>
                  )}
                  {(shift.status === 'full') && (
                    <Pressable
                      onPress={() => Alert.alert('Detalhes do turno', 'Os detalhes serão disponibilizados na próxima etapa.')}
                      className="mt-4 min-h-12 items-center justify-center rounded-lg bg-slate-100 px-4"
                    >
                      <Text className="text-sm font-semibold text-slate-700">Ver detalhes</Text>
                    </Pressable>
                  )}
                </View>
              );
            })}
          </View>
        ) : (
          <View className="items-center rounded-xl border border-slate-200 bg-white px-6 py-10">
            <CalendarBlankIcon size={32} color="#94A3B8" />
            <Text className="mt-3 text-base font-semibold text-slate-800">Sem turnos para este dia</Text>
            <Text className="mt-1 text-center text-sm leading-5 text-slate-500">
              Quando a escala deste dia estiver publicada, os turnos aparecerão aqui.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
