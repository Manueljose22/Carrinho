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
import { useShiftsRangeQuery } from '../../features/shifts/hooks/shifts-hooks';

type ShiftStatus = 'needsPartner' | 'available' | 'full' | 'closed' | 'cancelled' | 'done';

const statusInfo: Record<ShiftStatus, { label: string; bg: string; fg: string }> = {
  needsPartner: { label: 'Vagas disponíveis', bg: colors.warningContainer, fg: '#92400E' },
  available: { label: 'Disponível', bg: colors.successContainer, fg: '#166534' },
  full: { label: 'Completo', bg: colors.surfaceSubtle, fg: '#0F172A' },
  closed: { label: 'Inscrições encerradas', bg: colors.surfaceSubtle, fg: '#475569' },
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

function luandaDateParts(value: string | Date) {
  const date = value instanceof Date ? value : new Date(value);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Luanda',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  return Object.fromEntries(parts.map((part) => [part.type, part.value]));
}

function shiftDateKey(startsAt: string) {
  const parts = luandaDateParts(startsAt);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function shiftTime(value: string) {
  return new Intl.DateTimeFormat('pt-AO', {
    timeZone: 'Africa/Luanda',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(value));
}

function formatShortDate(date: Date) {
  return String(date.getDate()).padStart(2, '0');
}

function getShiftStatus(shift: {
  status: string;
  starts_at: string;
  ends_at: string;
  max_participants: number;
  signupCount: number;
}): ShiftStatus {
  if (shift.status === 'cancelled') return 'cancelled';

  const now = new Date();
  if (new Date(shift.ends_at).getTime() <= now.getTime()) return 'done';
  if (shift.status === 'closed') return 'closed';

  const count = shift.signupCount;
  if (count >= shift.max_participants) return 'full';
  if (count > 0) return 'needsPartner';
  return 'available';
}

export default function AgendaScreen() {
  const router = useRouter();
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

  // Os turnos são guardados em timestamptz. A fronteira +01:00 representa Africa/Luanda.
  const queryFrom = useMemo(
    () => new Date(`${dateKey(weekStart)}T00:00:00+01:00`),
    [weekStart],
  );
  const queryTo = useMemo(
    () => new Date(queryFrom.getTime() + 7 * 24 * 60 * 60 * 1000),
    [queryFrom],
  );
  const shiftsQuery = useShiftsRangeQuery(queryFrom, queryTo);
  const shifts = shiftsQuery.data ?? [];

  const selectedDate = weekDates[selectedDay];
  const selectedDateKey = dateKey(selectedDate);
  const dayShifts = shifts
    .filter((shift) => shiftDateKey(shift.starts_at) === selectedDateKey)
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at));

  const rangeLabel = `${formatShortDate(weekDates[0])} – ${formatShortDate(weekDates[6])} ${monthNames[weekDates[6].getMonth()].slice(0, 3)}`;

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950" edges={['top']}>
      <View className="border-b border-slate-200 bg-white dark:bg-slate-900 px-4 pt-3 pb-3">
        <View className="mb-3 flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-xl font-bold text-slate-900 dark:text-slate-100">Escala semanal</Text>
            <Text className="mt-1 text-xs font-semibold text-blue-600">
              {weekOffset === 0 ? 'Esta semana' : weekOffset === 1 ? 'Próxima semana' : weekOffset === -1 ? 'Semana anterior' : 'Semana'} · {rangeLabel}
            </Text>
          </View>
          <View className="flex-row gap-1">
            <Pressable
              accessibilityLabel="Semana anterior"
              onPress={() => setWeekOffset(value => value - 1)}
              className="h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white dark:bg-slate-900 active:bg-slate-100 dark:bg-slate-800"
            >
              <CaretLeftIcon size={21} color="#0F172A" />
            </Pressable>
            <Pressable
              accessibilityLabel="Próxima semana"
              onPress={() => setWeekOffset(value => value + 1)}
              className="h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white dark:bg-slate-900 active:bg-slate-100 dark:bg-slate-800"
            >
              <CaretRightIcon size={21} color="#0F172A" />
            </Pressable>
          </View>
        </View>

        <View className="flex-row gap-1">
          {weekDates.map((date, index) => {
            const active = selectedDay === index;
            const count = shifts.filter(
              (shift) => shiftDateKey(shift.starts_at) === dateKey(date) && shift.status !== 'cancelled',
            ).length;
            return (
              <Pressable
                key={dateKey(date)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => setSelectedDay(index)}
                className={`min-h-[52px] flex-1 items-center justify-center rounded-lg ${active ? 'bg-blue-600' : 'bg-transparent'}`}
              >
                <Text className={`text-[11px] ${active ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                  {weekDayNames[index]}
                </Text>
                <Text className={`mt-1 text-xs font-semibold ${active ? 'text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                  {formatShortDate(date)}
                </Text>
                {count > 0 && <View className={`mt-1 h-1 w-1 rounded-full ${active ? 'bg-white dark:bg-slate-900' : 'bg-blue-600'}`} />}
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
          <Text className="flex-1 text-base font-semibold text-slate-900 dark:text-slate-100">
            {fullWeekDayNames[selectedDay]}, {formatShortDate(selectedDate)} {monthNames[selectedDate.getMonth()]}
          </Text>
          <Text className="ml-2 text-xs text-slate-500 dark:text-slate-400">{dayShifts.length} turnos</Text>
        </View>

        {shiftsQuery.isLoading ? (
          <View className="rounded-xl border border-slate-200 bg-white dark:bg-slate-900 p-5">
            <Text className="text-sm text-slate-500 dark:text-slate-400">A carregar a escala...</Text>
          </View>
        ) : shiftsQuery.isError ? (
          <View className="rounded-xl border border-red-200 bg-white dark:bg-slate-900 p-4">
            <Text className="text-sm font-semibold text-red-700">Não foi possível carregar a escala.</Text>
            <Text className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {shiftsQuery.error instanceof Error ? shiftsQuery.error.message : 'Verifica a ligação e tenta novamente.'}
            </Text>
            <Pressable onPress={() => shiftsQuery.refetch()} className="mt-3 self-start rounded-lg bg-blue-600 px-4 py-2.5">
              <Text className="text-sm font-semibold text-white">Tentar novamente</Text>
            </Pressable>
          </View>
        ) : dayShifts.length ? (
          <View className="gap-4">
            {dayShifts.map((shift) => {
              const statusKey = getShiftStatus(shift);
              const status = statusInfo[statusKey];
              const muted = statusKey === 'cancelled' || statusKey === 'done';
              const locationName = shift.service_point?.name ?? 'Local de serviço';
              const publisherNames = shift.signups.length
                ? shift.signups.map((signup) => signup.full_name ?? 'Publicador').join(', ')
                : shift.signupCount > 0
                  ? 'Participantes inscritos'
                  : 'Sem publicadores inscritos';
              const vacancies = shift.availableSpots;
              const actionLabel = statusKey === 'needsPartner'
                ? 'Juntar-se a este turno'
                : statusKey === 'available' ? 'Inscrever-se' : 'Ver detalhes';
              const StatusIcon = statusKey === 'needsPartner'
                ? UserPlusIcon
                : statusKey === 'available' ? CheckCircleIcon
                  : statusKey === 'cancelled' ? XCircleIcon
                    : statusKey === 'done' ? CheckCircleIcon : UsersIcon;

              return (
                <View key={shift.id} className="rounded-xl border border-slate-200 bg-white dark:bg-slate-900 p-4">
                  <View className="mb-3 flex-row items-center justify-between gap-2">
                    <View className="flex-row items-center gap-2">
                      <ClockIcon size={20} color={muted ? '#94A3B8' : colors.primary} />
                      <Text className={`text-base font-semibold tabular-nums ${muted ? 'text-slate-500' : 'text-slate-900 dark:text-slate-100'}`}>
                        {shiftTime(shift.starts_at)} – {shiftTime(shift.ends_at)}
                      </Text>
                    </View>
                    <View className="max-w-[58%] flex-row items-center gap-1 rounded-full px-2.5 py-1" style={{ backgroundColor: status.bg }}>
                      <StatusIcon size={14} color={status.fg} />
                      <Text className="shrink text-[10px] font-semibold" style={{ color: status.fg }}>
                        {statusKey === 'needsPartner' ? `${vacancies} vaga(s) disponível(is)` : status.label}
                      </Text>
                    </View>
                  </View>

                  <Text className={`text-base font-medium ${muted ? 'text-slate-500' : 'text-slate-900 dark:text-slate-100'}`}>
                    {locationName}
                  </Text>
                  <Text className="mt-1 text-sm leading-5 text-slate-500 dark:text-slate-400">
                    {publisherNames}
                    {statusKey === 'needsPartner' || statusKey === 'available' || statusKey === 'full'
                      ? ` · ${shift.signupCount}/${shift.max_participants} vagas`
                      : ''}
                  </Text>

                  {statusKey !== 'cancelled' && statusKey !== 'done' && (
                    <Pressable
                      onPress={() => router.push({ pathname: '/turno/[id]', params: { id: shift.id } })}
                      className={`mt-4 min-h-12 items-center justify-center rounded-lg px-4 ${statusKey === 'needsPartner' ? 'bg-blue-600' : statusKey === 'available' ? 'border border-slate-300 bg-white dark:bg-slate-900' : 'bg-slate-100 dark:bg-slate-800'}`}
                    >
                      <Text className={`text-sm font-semibold ${statusKey === 'needsPartner' ? 'text-white' : statusKey === 'available' ? 'text-blue-600' : 'text-slate-700 dark:text-slate-300'}`}>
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
