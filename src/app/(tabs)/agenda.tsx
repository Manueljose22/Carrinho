import { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  CaretLeftIcon, CaretRightIcon, ClockIcon, UsersIcon, UserPlusIcon,
  CheckCircleIcon, XCircleIcon,
} from 'phosphor-react-native';
import { colors } from '../../constants/Colors';
import { EmptyShiftsState } from '../../components/states/InterfaceStates';
import { useShiftStore } from '../../features/coordenador/turnos/turnos-store';
import { useLocationStore } from '../../features/coordenador/locais/locais-store';
import type { Shift } from '../../features/coordenador/turnos/turnos-types';

type ShiftStatus = 'needsPartner' | 'available' | 'full' | 'cancelled' | 'done';

const statusInfo: Record<ShiftStatus, { label: string; bg: string; fg: string }> = {
  needsPartner: { label: 'Vagas disponíveis', bg: colors.warningContainer, fg: '#92400E' },
  available: { label: 'Disponível', bg: colors.successContainer, fg: '#166534' },
  full: { label: 'Completo', bg: colors.surfaceSubtle, fg: '#0F172A' },
  cancelled: { label: 'Cancelado', bg: colors.errorContainer, fg: '#991B1B' },
  done: { label: 'Concluído', bg: colors.surfaceSubtle, fg: '#64748B' },
};

const weekDayNames = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const fullWeekDayNames = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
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

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function formatShortDate(date: Date) {
  return String(date.getDate()).padStart(2, '0');
}

function getShiftStatus(shift: Shift): ShiftStatus {
  if (shift.cancelled) return 'cancelled';

  const today = new Date();
  const shiftDate = shift.date;
  const todayKey = dateKey(today);

  if (shiftDate < todayKey) return 'done';
  if (shiftDate === todayKey) {
    const now = `${String(today.getHours()).padStart(2, '0')}:${String(today.getMinutes()).padStart(2, '0')}`;
    if (shift.end <= now) return 'done';
  }

  if (shift.publishers.length >= shift.capacity) return 'full';
  if (shift.publishers.length > 0) return 'needsPartner';
  return 'available';
}

export default function AgendaScreen() {
  const router = useRouter();
  const shifts = useShiftStore((state) => state.shifts);
  const locations = useLocationStore((state) => state.locations);
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState(() => (new Date().getDay() + 6) % 7);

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
  const selectedDateKey = dateKey(selectedDate);
  const dayShifts = shifts
    .filter((shift) => shift.date === selectedDateKey)
    .sort((a, b) => a.start.localeCompare(b.start));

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
            const count = shifts.filter((shift) => shift.date === dateKey(date) && !shift.cancelled).length;
            return (
              <Pressable
                key={dateKey(date)}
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
                {count > 0 && <View className={`mt-1 h-1 w-1 rounded-full ${active ? 'bg-white' : 'bg-blue-600'}`} />}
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
            {fullWeekDayNames[selectedDay]}, {formatShortDate(selectedDate)} {monthNames[selectedDate.getMonth()]}
          </Text>
          <Text className="ml-2 text-xs text-slate-500">{dayShifts.length} turnos</Text>
        </View>

        {dayShifts.length ? (
          <View className="gap-4">
            {dayShifts.map((shift) => {
              const statusKey = getShiftStatus(shift);
              const status = statusInfo[statusKey];
              const muted = statusKey === 'cancelled' || statusKey === 'done';
              const locationName = locations.find((location) => location.id === shift.placeId)?.name ?? shift.place;
              const publisherNames = shift.publishers.length
                ? shift.publishers.join(', ')
                : 'Sem publicadores inscritos';
              const vacancies = Math.max(shift.capacity - shift.publishers.length, 0);
              const actionLabel = statusKey === 'needsPartner'
                ? 'Juntar-se a este turno'
                : statusKey === 'available' ? 'Inscrever-se' : 'Ver detalhes';
              const StatusIcon = statusKey === 'needsPartner'
                ? UserPlusIcon
                : statusKey === 'available' ? CheckCircleIcon
                  : statusKey === 'cancelled' ? XCircleIcon
                    : statusKey === 'done' ? CheckCircleIcon : UsersIcon;

              return (
                <View key={shift.id} className="rounded-xl border border-slate-200 bg-white p-4">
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
                        {statusKey === 'needsPartner' ? `${vacancies} vaga(s) disponível(is)` : status.label}
                      </Text>
                    </View>
                  </View>

                  <Text className={`text-base font-medium ${muted ? 'text-slate-500' : 'text-slate-900'}`}>
                    {locationName}
                  </Text>
                  <Text className="mt-1 text-sm leading-5 text-slate-500">
                    {publisherNames}
                    {statusKey === 'needsPartner' || statusKey === 'available' || statusKey === 'full'
                      ? ` · ${shift.publishers.length}/${shift.capacity} vagas`
                      : ''}
                  </Text>

                  {statusKey !== 'cancelled' && statusKey !== 'done' && (
                    <Pressable
                      onPress={() => router.push({ pathname: '/turno/[id]', params: { id: shift.id } })}
                      className={`mt-4 min-h-12 items-center justify-center rounded-lg px-4 ${statusKey === 'needsPartner' ? 'bg-blue-600' : statusKey === 'available' ? 'border border-slate-300 bg-white' : 'bg-slate-100'}`}
                    >
                      <Text className={`text-sm font-semibold ${statusKey === 'needsPartner' ? 'text-white' : statusKey === 'available' ? 'text-blue-600' : 'text-slate-700'}`}>
                        {actionLabel}
                      </Text>
                    </Pressable>
                  )}
                </View>
              );
            })}
          </View>
        ) : (
          <EmptyShiftsState
            title="Sem turnos publicados neste dia"
            description="Quando a coordenação publicar turnos para este dia, eles aparecerão aqui."
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
