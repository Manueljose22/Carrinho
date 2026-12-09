import { useEffect, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeftIcon, CaretLeftIcon, CaretRightIcon, ClockIcon, MapPinIcon, PlusIcon, UserPlusIcon, PencilSimpleIcon, XCircleIcon } from 'phosphor-react-native';
import { useShiftStore } from '../../../features/coordenador/turnos/turnos-store';
import { usePublishersQuery } from '../../../features/coordenador/publicadores/hooks/publicadores-hooks';
import { EmptyShiftsState } from '../../../components/states/InterfaceStates';

const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const fullDays = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

function mondayOf(date: Date) {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  value.setDate(value.getDate() - ((value.getDay() + 6) % 7));
  return value;
}
function plusDays(date: Date, count: number) {
  const value = new Date(date);
  value.setDate(value.getDate() + count);
  return value;
}
function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export default function ManageShiftsScreen() {
  const router = useRouter();
  const shifts = useShiftStore((state) => state.shifts);
  const loadRange = useShiftStore((state) => state.loadRange);
  const loading = useShiftStore((state) => state.loading);
  const loadError = useShiftStore((state) => state.error);
  const { data: publishers = [] } = usePublishersQuery();
  const cancelShift = useShiftStore((state) => state.cancelShift);
  const reactivateShift = useShiftStore((state) => state.reactivateShift);
  const addPublisher = useShiftStore((state) => state.addPublisher);
  const removePublisher = useShiftStore((state) => state.removePublisher);
  const [registrationShiftId, setRegistrationShiftId] = useState<string | null>(null);
  const registrationShift = shifts.find((shift) => shift.id === registrationShiftId) ?? null;
  const availablePublishers = publishers.filter((publisher) => publisher.active && publisher.role === 'Publicador' && !registrationShift?.signups.some((signup) => signup.profileId === publisher.id));
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState(() => (new Date().getDay() + 6) % 7);
  const weekStart = useMemo(() => {
    const date = mondayOf(new Date());
    date.setDate(date.getDate() + weekOffset * 7);
    return date;
  }, [weekOffset]);
  const dates = useMemo(() => days.map((_, index) => plusDays(weekStart, index)), [weekStart]);
  useEffect(() => {
    void loadRange(weekStart, plusDays(weekStart, 7)).catch(() => undefined);
  }, [weekStart, loadRange]);

  const selectedDate = dates[selectedDay];
  const dayShifts = shifts.filter((shift) => shift.date === dateKey(selectedDate));
  const range = `${dates[0].getDate()}–${dates[6].getDate()} ${months[dates[6].getMonth()]}`;

  const manageRegistrations = (shiftId: string) => setRegistrationShiftId(shiftId);

  const confirmCancel = (id: string) => Alert.alert('Cancelar turno', 'O turno será marcado como cancelado. Os publicadores inscritos devem ser notificados.', [
    { text: 'Manter turno', style: 'cancel' },
    { text: 'Cancelar turno', style: 'destructive', onPress: () => { void cancelShift(id).catch((error) => Alert.alert('Erro', error instanceof Error ? error.message : 'Não foi possível cancelar o turno.')); } },
  ]);

  const confirmReactivate = (id: string) => Alert.alert('Reactivar turno', 'O turno voltará a ficar activo na escala. Confirma?', [
    { text: 'Não', style: 'cancel' },
    { text: 'Reactivar', onPress: () => { void reactivateShift(id).catch((error) => Alert.alert('Erro', error instanceof Error ? error.message : 'Não foi possível reactivar o turno.')); } },
  ]);

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950" edges={['top']}>
      <View className="border-b border-slate-200 bg-white dark:bg-slate-900 px-4 pb-3 pt-2">
        <View className="mb-3 flex-row items-center">
          <Pressable onPress={() => router.back()} className="mr-2 h-10 w-10 items-center justify-center rounded-full active:bg-slate-100 dark:bg-slate-800">
            <ArrowLeftIcon size={22} color="#0F172A" />
          </Pressable>

          <View className="flex-1">
            <Text className="text-xl font-bold text-slate-900 dark:text-slate-100">Gerir turnos</Text>
            <Text className="mt-1 text-xs font-semibold text-blue-600">{range}</Text>
          </View>

          <Pressable onPress={() => router.push('/coordenador/turnos/novo' as never)} className="flex-row items-center gap-1 rounded-lg bg-blue-600 px-3 py-2.5 active:bg-blue-700">
            <PlusIcon size={18} color="#FFFFFF" weight="bold" />
            <Text className="text-sm font-semibold text-white">Novo</Text>
          </Pressable>
        </View>

        <View className="mb-2 flex-row items-center justify-between">
          <Pressable onPress={() => setWeekOffset((v) => v - 1)} className="h-9 w-9 items-center justify-center rounded-full border border-slate-200 dark:border-slate-800">
            <CaretLeftIcon size={18} color="#334155" />
          </Pressable>
          <Text className="text-sm font-semibold text-slate-700 dark:text-slate-300">{weekOffset === 0 ? 'Esta semana' : weekOffset === 1 ? 'Próxima semana' : weekOffset === -1 ? 'Semana anterior' : 'Semana'}</Text>
          <Pressable onPress={() => setWeekOffset((v) => v + 1)} className="h-9 w-9 items-center justify-center rounded-full border border-slate-200 dark:border-slate-800">
            <CaretRightIcon size={18} color="#334155" />
          </Pressable>
        </View>

        <View className="flex-row gap-1">
          {dates.map((date, index) => {
            const active = index === selectedDay;
            return <Pressable key={dateKey(date)} onPress={() => setSelectedDay(index)} className={`min-h-[48px] flex-1 items-center justify-center rounded-lg ${active ? 'bg-blue-600' : ''}`}>
              <Text className={`text-[11px] ${active ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`}>{days[index]}</Text>
              <Text className={`mt-1 text-xs font-semibold ${active ? 'text-white' : 'text-slate-800 dark:text-slate-200'}`}>{date.getDate()}</Text>
            </Pressable>;
          })}
        </View>
      </View>

      <Modal visible={!!registrationShift} transparent animationType="slide" onRequestClose={() => setRegistrationShiftId(null)}>
        <View className="flex-1 justify-end bg-black/40">
          <View className="max-h-[80%] rounded-t-3xl bg-white dark:bg-slate-900 px-5 pb-8 pt-5">
            <View className="mb-4 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-lg font-bold text-slate-900 dark:text-slate-100">Gerir inscrições</Text>
                <Text className="mt-1 text-xs text-slate-500 dark:text-slate-400">{registrationShift?.publishers.length ?? 0} de {registrationShift?.capacity ?? 0} vagas preenchidas</Text>
              </View>
              <Pressable onPress={() => setRegistrationShiftId(null)} className="rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-2"><Text className="text-sm font-semibold text-slate-600 dark:text-slate-300">Fechar</Text></Pressable>
            </View>
            <Text className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">Publicadores inscritos</Text>
            <ScrollView className="max-h-48" showsVerticalScrollIndicator={false}>
              {registrationShift?.signups.map((signup) => <View key={signup.id} className="mb-2 flex-row items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                <Text className="flex-1 text-sm font-medium text-slate-800 dark:text-slate-200">{signup.name}</Text>
                <Pressable onPress={() => registrationShiftId && void removePublisher(registrationShiftId, signup.id).catch((error) => Alert.alert('Erro', error instanceof Error ? error.message : 'Não foi possível remover a inscrição.'))} className="rounded-lg bg-red-50 px-3 py-2"><Text className="text-xs font-semibold text-red-700">Remover</Text></Pressable>
              </View>)}
              {!registrationShift?.signups.length && <Text className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3 text-sm text-slate-500 dark:text-slate-400">Ainda não há publicadores inscritos.</Text>}
            </ScrollView>
            <Text className="mb-2 mt-5 text-sm font-semibold text-slate-700 dark:text-slate-300">Adicionar publicador</Text>
            {registrationShift && registrationShift.publishers.length >= registrationShift.capacity ? <Text className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Este turno já atingiu a capacidade máxima.</Text> : availablePublishers.length ? <ScrollView className="max-h-52" showsVerticalScrollIndicator={false}>
              {availablePublishers.map((publisher) => <Pressable key={publisher.id} onPress={() => registrationShiftId && void addPublisher(registrationShiftId, publisher.id).catch((error) => Alert.alert('Erro', error instanceof Error ? error.message : 'Não foi possível adicionar o publicador.'))} className="mb-2 flex-row items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 p-3 active:bg-blue-50">
                <View><Text className="text-sm font-semibold text-slate-800 dark:text-slate-200">{publisher.name}</Text><Text className="mt-1 text-xs text-slate-500 dark:text-slate-400">{publisher.phone}</Text></View>
                <View className="rounded-lg bg-blue-50 px-3 py-2"><Text className="text-xs font-semibold text-blue-700">Adicionar</Text></View>
              </Pressable>)}
            </ScrollView> : <Text className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3 text-sm text-slate-500 dark:text-slate-400">Não há outros publicadores activos disponíveis para este turno.</Text>}
          </View>
        </View>
      </Modal>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        <View className="mb-4 flex-row items-center justify-between">
          <Text className="text-base font-bold text-slate-900 dark:text-slate-100">{fullDays[selectedDay]}, {selectedDate.getDate()} {months[selectedDate.getMonth()]}</Text>
          <Text className="text-xs text-slate-500 dark:text-slate-400">{dayShifts.length} turnos</Text>
        </View>

        {loading ? <Text className="rounded-xl bg-white dark:bg-slate-900 p-4 text-sm text-slate-500 dark:text-slate-400">A carregar turnos...</Text> : loadError ? <View className="rounded-xl border border-red-100 bg-red-50 p-4"><Text className="text-sm text-red-700">{loadError}</Text><Pressable onPress={() => void loadRange(weekStart, plusDays(weekStart, 7)).catch(() => undefined)} className="mt-3 self-start rounded-lg bg-white dark:bg-slate-900 px-3 py-2"><Text className="text-xs font-semibold text-red-700">Tentar novamente</Text></Pressable></View> : dayShifts.length ? dayShifts.map((shift) => {
          const full = shift.publishers.length >= shift.capacity;
          const locationName = shift.place;
          return <View key={shift.id} className="mb-3 rounded-xl border border-slate-200 bg-white dark:bg-slate-900 p-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <ClockIcon size={19} color="#2563EB" />
                <Text className="text-base font-bold text-slate-900 dark:text-slate-100">{shift.start}–{shift.end}</Text>
              </View>
              <View className={`rounded-full px-2.5 py-1 ${shift.cancelled ? 'bg-red-50' : full ? 'bg-emerald-50' : 'bg-amber-50'}`}>
                <Text className={`text-xs font-semibold ${shift.cancelled ? 'text-red-700' : full ? 'text-emerald-700' : 'text-amber-800'}`}>{shift.cancelled ? 'Cancelado' : `${shift.publishers.length}/${shift.capacity} inscritos`}</Text>
              </View>
            </View>

            <View className="mt-3 flex-row items-start gap-2">
              <MapPinIcon size={19} color="#64748B" />
              <Text className="flex-1 text-sm font-medium text-slate-800 dark:text-slate-200">{locationName}</Text>
            </View>

            <Text className="mt-2 text-sm leading-5 text-slate-500 dark:text-slate-400">{shift.publishers.length ? shift.publishers.join(', ') : 'Sem publicadores inscritos'}{!shift.cancelled && !full ? ' · Precisa de parceiro' : ''}</Text>
            
            <View className="mt-4 flex-row flex-wrap gap-2">
              {!shift.cancelled && <Pressable onPress={() => manageRegistrations(shift.id)} className="min-h-10 flex-row items-center gap-1.5 rounded-lg bg-blue-50 px-3">
                <UserPlusIcon size={17} color="#2563EB" /><Text className="text-xs font-semibold text-blue-700">Inscrições</Text>
              </Pressable>}

              {!shift.cancelled && <Pressable onPress={() => router.push(`/coordenador/turnos/${shift.id}` as never)} className="min-h-10 flex-row items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-3">
                <PencilSimpleIcon size={16} color="#475569" /><Text className="text-xs font-semibold text-slate-700 dark:text-slate-300">Editar</Text>
              </Pressable>}

              {!shift.cancelled ? <Pressable onPress={() => confirmCancel(shift.id)} className="min-h-10 flex-row items-center gap-1.5 rounded-lg border border-red-100 px-3">
                <XCircleIcon size={16} color="#B91C1C" /><Text className="text-xs font-semibold text-red-700">Cancelar</Text>
              </Pressable> : <Pressable onPress={() => confirmReactivate(shift.id)} className="min-h-10 flex-row items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3">
                <Text className="text-xs font-semibold text-emerald-700">Reactivar turno</Text>
              </Pressable>}

            </View>
          </View>;
        }) : <EmptyShiftsState
          title="Sem turnos neste dia"
          description="Crie um turno para preencher a escala."
          action={{ label: 'Criar turno', onPress: () => router.push('/coordenador/turnos/novo' as never) }}
        />
        }
      </ ScrollView>
    </SafeAreaView>
  );
}
