import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeftIcon, MapPinIcon } from 'phosphor-react-native';
import { useShiftStore } from '../../../features/coordenador/turnos/turnos-store';
import { useLocationsQuery } from '../../../features/coordenador/locais/hooks/locais-hooks';
import { isFutureShiftDateTime, isValidShiftDate, isValidShiftPeriod } from '../../../features/coordenador/turnos/turnos-validation';

const inputClass = 'rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900';

export default function EditShiftScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const shift = useShiftStore((state) => state.shifts.find((item) => item.id === id));
  const updateShift = useShiftStore((state) => state.updateShift);
  const loadShift = useShiftStore((state) => state.loadShift);
  const [loadingShift, setLoadingShift] = useState(true);
  const [saving, setSaving] = useState(false);
  const { data: locations = [] } = useLocationsQuery();
  const activeLocations = locations.filter((location) => location.active);
  useEffect(() => {
    let active = true;
    setLoadingShift(true);
    void loadShift(id).catch(() => undefined).finally(() => {
      if (active) setLoadingShift(false);
    });
    return () => { active = false; };
  }, [id, loadShift]);

  const [placeId, setPlaceId] = useState('');
  const [date, setDate] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [capacity, setCapacity] = useState<2 | 3>(2);
  const [instructions, setInstructions] = useState('');

  useEffect(() => {
    if (!shift) return;
    const linkedLocation = shift.placeId
      ? locations.find((location) => location.id === shift.placeId)
      : locations.find((location) => location.name === shift.place);
    setPlaceId(linkedLocation?.id ?? '');
    setDate(shift.date);
    setStart(shift.start);
    setEnd(shift.end);
    setCapacity(shift.capacity);
    setInstructions(shift.instructions);
  }, [shift, locations]);

  const save = async () => {
    if (!shift) return;
    const selectedLocation = locations.find((location) => location.id === placeId);
    const canKeepInactiveLocation = selectedLocation?.id === shift.placeId;
    if (!selectedLocation || (!selectedLocation.active && !canKeepInactiveLocation) || !isValidShiftDate(date)) {
      Alert.alert('Dados inválidos', 'Seleccione um ponto de serviço activo e indique uma data real no formato AAAA-MM-DD.');
      return;
    }
    if (!isValidShiftPeriod(start, end)) {
      Alert.alert('Horário inválido', 'Use horários válidos no formato HH:MM e indique um término posterior ao início.');
      return;
    }
    if (!isFutureShiftDateTime(date, start)) {
      Alert.alert('Data e horário no passado', 'O início do turno deve ser posterior à data e hora actuais de Luanda.');
      return;
    }
    if (capacity < shift.signups.length) {
      Alert.alert(
        'Capacidade insuficiente',
        `Existem ${shift.signups.length} publicadores inscritos. A capacidade não pode ser inferior a esse número.`,
      );
      return;
    }

    setSaving(true);
    try {
      await updateShift(shift.id, { placeId: selectedLocation.id, place: selectedLocation.name, date, start, end, capacity, instructions });
      Alert.alert('Alterações guardadas', 'O turno foi actualizado com sucesso.', [{ text: 'OK', onPress: () => router.replace('/coordenador/turnos' as never) }]);
    } catch (error) {
      Alert.alert('Não foi possível actualizar', error instanceof Error ? error.message : 'Verifique a ligação e tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  if (!shift && loadingShift) return <SafeAreaView className="flex-1 items-center justify-center bg-slate-50" edges={['top']}><Text className="text-sm text-slate-500">A carregar turno...</Text></SafeAreaView>;

  if (!shift) return <SafeAreaView className="flex-1 items-center justify-center bg-slate-50 px-6" edges={['top']}>
    <Text className="text-base font-semibold text-slate-800">Turno não encontrado</Text>
    <Pressable onPress={() => router.replace('/coordenador/turnos' as never)} className="mt-4 rounded-lg bg-blue-600 px-4 py-3"><Text className="font-semibold text-white">Voltar à escala</Text></Pressable>
  </SafeAreaView>;

  if (shift.cancelled) return <SafeAreaView className="flex-1 items-center justify-center bg-slate-50 px-6" edges={['top']}>
    <Text className="text-base font-semibold text-slate-800">Este turno está cancelado</Text>
    <Text className="mt-2 text-center text-sm leading-5 text-slate-500">Para alterar este turno, reactive-o primeiro na escala de turnos.</Text>
    <Pressable onPress={() => router.replace('/coordenador/turnos' as never)} className="mt-4 rounded-lg bg-blue-600 px-4 py-3"><Text className="font-semibold text-white">Voltar à escala</Text></Pressable>
  </SafeAreaView>;

  const currentLocationInactive = !activeLocations.some((location) => location.id === placeId);

  return <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
    <View className="flex-row items-center border-b border-slate-200 bg-white px-4 py-3">
      <Pressable onPress={() => router.back()} className="mr-2 h-10 w-10 items-center justify-center rounded-full"><ArrowLeftIcon size={22} color="#0F172A" /></Pressable>
      <Text className="text-xl font-bold text-slate-900">Editar turno</Text>
    </View>

    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 36 }} keyboardShouldPersistTaps="handled">
      <Text className="mb-2 text-sm font-semibold text-slate-700">Ponto de serviço *</Text>
      {currentLocationInactive && <View className="mb-2 rounded-xl border border-amber-200 bg-amber-50 p-3"><Text className="text-xs leading-5 text-amber-800">O local actual está inactivo. Pode mantê-lo neste turno ou seleccionar outro ponto activo.</Text><Text className="mt-1 text-sm font-semibold text-amber-900">{shift.place}</Text></View>}
      <View className="gap-2">
        {currentLocationInactive && locations.find((location) => location.id === shift.placeId) ? (
          <Pressable
            onPress={() => { if (shift.placeId) setPlaceId(shift.placeId); }}
            className={`flex-row items-center gap-3 rounded-xl border p-3.5 ${placeId === shift.placeId ? 'border-amber-500 bg-amber-50' : 'border-amber-200 bg-white'}`}
          >
            <MapPinIcon size={20} color="#B45309" />
            <View className="flex-1">
              <Text className="text-sm font-semibold text-amber-900">{shift.place}</Text>
              <Text className="mt-1 text-xs text-amber-800">Local actual · Inactivo — manter neste turno</Text>
            </View>
            {placeId === shift.placeId && <Text className="text-xs font-bold text-amber-800">Seleccionado</Text>}
          </Pressable>
        ) : null}
        {activeLocations.map((location) => <Pressable key={location.id} onPress={() => setPlaceId(location.id)} className={`flex-row items-center gap-3 rounded-xl border p-3.5 ${placeId === location.id ? 'border-blue-600 bg-blue-50' : 'border-slate-200 bg-white'}`}>
          <MapPinIcon size={20} color={placeId === location.id ? '#2563EB' : '#64748B'} />
          <View className="flex-1"><Text className={`text-sm font-semibold ${placeId === location.id ? 'text-blue-800' : 'text-slate-800'}`}>{location.name}</Text><Text className="mt-1 text-xs text-slate-500">{location.address}</Text></View>
          {placeId === location.id && <Text className="text-xs font-bold text-blue-700">Seleccionado</Text>}
        </Pressable>)}
      </View>

      <Text className="mb-2 mt-4 text-sm font-semibold text-slate-700">Data * (AAAA-MM-DD)</Text>
      <TextInput value={date} onChangeText={setDate} className={inputClass} />
      
      <View className="mt-4 flex-row gap-3">
        <View className="flex-1"><Text className="mb-2 text-sm font-semibold text-slate-700">Início *</Text><TextInput value={start} onChangeText={setStart} className={inputClass} /></View>
        <View className="flex-1"><Text className="mb-2 text-sm font-semibold text-slate-700">Término *</Text><TextInput value={end} onChangeText={setEnd} className={inputClass} /></View>
      </View>

      <Text className="mb-2 mt-4 text-sm font-semibold text-slate-700">Capacidade</Text>
      <View className="flex-row gap-2">{([2, 3] as const).map((value) => <Pressable key={value} onPress={() => setCapacity(value)} className={`flex-1 rounded-xl border px-4 py-3 ${capacity === value ? 'border-blue-600 bg-blue-50' : 'border-slate-200 bg-white'}`}><Text className={`text-center text-sm font-semibold ${capacity === value ? 'text-blue-700' : 'text-slate-700'}`}>{value} publicadores</Text></Pressable>)}</View>
      <Text className="mb-2 mt-4 text-sm font-semibold text-slate-700">Instruções</Text>
      <TextInput value={instructions} onChangeText={setInstructions} multiline numberOfLines={4} textAlignVertical="top" className={`${inputClass} min-h-24`} />
      <Pressable onPress={save} disabled={saving} className={`mt-6 min-h-12 items-center justify-center rounded-xl px-4 ${saving ? "bg-blue-300" : "bg-blue-600"}`}><Text className="text-sm font-bold text-white">{saving ? "A guardar..." : "Guardar alterações"}</Text></Pressable>
    
    </ScrollView>
  </SafeAreaView>;
}
