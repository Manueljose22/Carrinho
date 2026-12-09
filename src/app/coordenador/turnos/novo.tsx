import { useRouter } from 'expo-router';
import { ArrowLeftIcon, MapPinIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocationsQuery } from '../../../features/coordenador/locais/hooks/locais-hooks';
import { useShiftStore } from '../../../features/coordenador/turnos/turnos-store';
import { getDefaultShiftDate, isValidShiftDate, isValidShiftPeriod } from '../../../features/coordenador/turnos/turnos-validation';

const fieldClass = 'rounded-xl border border-slate-200 bg-white dark:bg-slate-900 px-3.5 py-3 text-sm text-slate-900 dark:text-slate-100';

export default function NewShiftScreen() {
  const router = useRouter();
  const createShift = useShiftStore((state) => state.createShift);
  const { data: locations = [] } = useLocationsQuery();
  const activeLocations = locations.filter((location) => location.active);
  const [placeId, setPlaceId] = useState('');
  const [date, setDate] = useState(getDefaultShiftDate);
  const [start, setStart] = useState('08:00');
  const [end, setEnd] = useState('10:00');
  const [capacity, setCapacity] = useState<2 | 3>(2);
  const [instructions, setInstructions] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const selectedLocation = activeLocations.find((location) => location.id === placeId);
    if (!selectedLocation) {
      Alert.alert('Ponto de serviço obrigatório', 'Seleccione um dos pontos de serviço activos.');
      return;
    }
    if (!isValidShiftDate(date)) {
      Alert.alert('Data inválida', 'Indique uma data real no formato AAAA-MM-DD.');
      return;
    }
    if (!isValidShiftPeriod(start, end)) {
      Alert.alert('Horário inválido', 'Use horários válidos no formato HH:MM e indique um término posterior ao início.');
      return;
    }
    setSaving(true);
    try {
      await createShift({ placeId: selectedLocation.id, place: selectedLocation.name, date, start, end, capacity, instructions });
      Alert.alert('Turno criado', 'O turno foi criado com sucesso.', [{ text: 'Continuar', onPress: () => router.replace('/coordenador/turnos' as never) }]);
    } catch (error) {
      Alert.alert('Não foi possível criar o turno', error instanceof Error ? error.message : 'Verifique a ligação e tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  return <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950" edges={['top']}>

    <View className="flex-row items-center border-b border-slate-200 bg-white dark:bg-slate-900 px-4 py-3">
      <Pressable onPress={() => router.back()} className="mr-2 h-10 w-10 items-center justify-center rounded-full"><ArrowLeftIcon size={22} color="#0F172A" /></Pressable>
      <Text className="text-xl font-bold text-slate-900 dark:text-slate-100">Novo turno</Text>
    </View>

    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 36 }} keyboardShouldPersistTaps="handled">
      <Text className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">Ponto de serviço *</Text>

      {activeLocations.length ? <View className="gap-2">
        {activeLocations.map((location) => <Pressable key={location.id} onPress={() => setPlaceId(location.id)} className={`flex-row items-center gap-3 rounded-xl border p-3.5 ${placeId === location.id ? 'border-blue-600 bg-blue-50' : 'border-slate-200 bg-white dark:bg-slate-900'}`}>
          <MapPinIcon size={20} color={placeId === location.id ? '#2563EB' : '#64748B'} />
          <View className="flex-1">
            <Text className={`text-sm font-semibold ${placeId === location.id ? 'text-blue-800' : 'text-slate-800 dark:text-slate-200'}`}>{location.name}</Text>
            <Text className="mt-1 text-xs text-slate-500 dark:text-slate-400">{location.address}</Text>
          </View>
          {placeId === location.id && <Text className="text-xs font-bold text-blue-700">Seleccionado</Text>}
        </Pressable>)}

      </View> : <Text className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Não existem pontos de serviço activos. Active um local antes de criar o turno.</Text>}

      <Text className="mb-2 mt-4 text-sm font-semibold text-slate-700 dark:text-slate-300">Data * (AAAA-MM-DD)</Text>
      <TextInput value={date} onChangeText={setDate} placeholder="AAAA-MM-DD" className={fieldClass} />

      <View className="mt-4 flex-row gap-3">
        <View className="flex-1"><Text className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">Início *</Text><TextInput value={start} onChangeText={setStart} placeholder="08:00" className={fieldClass} /></View>
        <View className="flex-1"><Text className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">Término *</Text><TextInput value={end} onChangeText={setEnd} placeholder="10:00" className={fieldClass} /></View>

      </View>

      <Text className="mb-2 mt-4 text-sm font-semibold text-slate-700 dark:text-slate-300">Vagas para publicadores</Text>
      <View className="flex-row gap-2">{([2, 3] as const).map((value) => <Pressable key={value} onPress={() => setCapacity(value)} className={`flex-1 rounded-xl border px-4 py-3 ${capacity === value ? 'border-blue-600 bg-blue-50' : 'border-slate-200 bg-white dark:bg-slate-900'}`}><Text className={`text-center text-sm font-semibold ${capacity === value ? 'text-blue-700' : 'text-slate-700 dark:text-slate-300'}`}>{value} publicadores</Text></Pressable>)}</View>
      <Text className="mb-2 mt-4 text-sm font-semibold text-slate-700 dark:text-slate-300">Instruções (opcional)</Text>
      <TextInput value={instructions} onChangeText={setInstructions} placeholder="Informações adicionais para o turno" multiline numberOfLines={4} textAlignVertical="top" className={`${fieldClass} min-h-24`} />

      <Pressable onPress={save} disabled={!activeLocations.length || saving} className={`mt-6 min-h-12 items-center justify-center rounded-xl px-4 ${activeLocations.length && !saving ? 'bg-blue-600 active:bg-blue-700' : 'bg-slate-300'}`}>
        <Text className="text-sm font-bold text-white">{saving ? 'A guardar...' : 'Guardar turno'}</Text>
      </Pressable>

    </ScrollView>
  </SafeAreaView>;
}
