import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeftIcon, MapPinIcon } from 'phosphor-react-native';
import { useShiftStore } from '../../../features/coordenador/turnos/turnos-store';
import { useLocationStore } from '../../../features/coordenador/locais/locais-store';

const fieldClass = 'rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900';

export default function NewShiftScreen() {
  const router = useRouter();
  const createShift = useShiftStore((state) => state.createShift);
  const locations = useLocationStore((state) => state.locations);
  const activeLocations = locations.filter((location) => location.active);
  const [place, setPlace] = useState('');
  const [date, setDate] = useState('2026-12-08');
  const [start, setStart] = useState('08:00');
  const [end, setEnd] = useState('10:00');
  const [capacity, setCapacity] = useState<2 | 3>(2);
  const [instructions, setInstructions] = useState('');

  const save = () => {
    if (!place) {
      Alert.alert('Ponto de serviço obrigatório', 'Seleccione um dos pontos de serviço activos.');
      return;
    }
    if (!date.trim() || !start.trim() || !end.trim()) {
      Alert.alert('Campos obrigatórios', 'Preencha a data e os horários.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(start) || !/^\d{2}:\d{2}$/.test(end)) {
      Alert.alert('Formato inválido', 'Use a data AAAA-MM-DD e os horários HH:MM.');
      return;
    }
    if (start >= end) {
      Alert.alert('Horário inválido', 'A hora de término deve ser posterior à hora de início.');
      return;
    }
    createShift({ place, date, start, end, capacity, instructions });
    Alert.alert('Turno criado', 'O turno foi adicionado à escala de demonstração.', [{ text: 'Continuar', onPress: () => router.replace('/coordenador/turnos' as never) }]);
  };

  return <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
    <View className="flex-row items-center border-b border-slate-200 bg-white px-4 py-3">
      <Pressable onPress={() => router.back()} className="mr-2 h-10 w-10 items-center justify-center rounded-full"><ArrowLeftIcon size={22} color="#0F172A" /></Pressable>
      <Text className="text-xl font-bold text-slate-900">Novo turno</Text>
    </View>
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 36 }} keyboardShouldPersistTaps="handled">
      <Text className="mb-2 text-sm font-semibold text-slate-700">Ponto de serviço *</Text>
      {activeLocations.length ? <View className="gap-2">
        {activeLocations.map((location) => <Pressable key={location.id} onPress={() => setPlace(location.name)} className={`flex-row items-center gap-3 rounded-xl border p-3.5 ${place === location.name ? 'border-blue-600 bg-blue-50' : 'border-slate-200 bg-white'}`}>
          <MapPinIcon size={20} color={place === location.name ? '#2563EB' : '#64748B'} />
          <View className="flex-1">
            <Text className={`text-sm font-semibold ${place === location.name ? 'text-blue-800' : 'text-slate-800'}`}>{location.name}</Text>
            <Text className="mt-1 text-xs text-slate-500">{location.address}</Text>
          </View>
          {place === location.name && <Text className="text-xs font-bold text-blue-700">Seleccionado</Text>}
        </Pressable>)}
      </View> : <Text className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Não existem pontos de serviço activos. Active um local antes de criar o turno.</Text>}
      <Text className="mb-2 mt-4 text-sm font-semibold text-slate-700">Data * (AAAA-MM-DD)</Text>
      <TextInput value={date} onChangeText={setDate} placeholder="2026-12-08" className={fieldClass} />
      <View className="mt-4 flex-row gap-3">
        <View className="flex-1"><Text className="mb-2 text-sm font-semibold text-slate-700">Início *</Text><TextInput value={start} onChangeText={setStart} placeholder="08:00" className={fieldClass} /></View>
        <View className="flex-1"><Text className="mb-2 text-sm font-semibold text-slate-700">Término *</Text><TextInput value={end} onChangeText={setEnd} placeholder="10:00" className={fieldClass} /></View>
      </View>
      <Text className="mb-2 mt-4 text-sm font-semibold text-slate-700">Vagas para publicadores</Text>
      <View className="flex-row gap-2">{([2, 3] as const).map((value) => <Pressable key={value} onPress={() => setCapacity(value)} className={`flex-1 rounded-xl border px-4 py-3 ${capacity === value ? 'border-blue-600 bg-blue-50' : 'border-slate-200 bg-white'}`}><Text className={`text-center text-sm font-semibold ${capacity === value ? 'text-blue-700' : 'text-slate-700'}`}>{value} publicadores</Text></Pressable>)}</View>
      <Text className="mb-2 mt-4 text-sm font-semibold text-slate-700">Instruções (opcional)</Text>
      <TextInput value={instructions} onChangeText={setInstructions} placeholder="Informações adicionais para o turno" multiline numberOfLines={4} textAlignVertical="top" className={`${fieldClass} min-h-24`} />
      <Pressable onPress={save} disabled={!activeLocations.length} className={`mt-6 min-h-12 items-center justify-center rounded-xl px-4 ${activeLocations.length ? 'bg-blue-600 active:bg-blue-700' : 'bg-slate-300'}`}>
        <Text className="text-sm font-bold text-white">Guardar turno</Text>
      </Pressable>
    </ScrollView>
  </SafeAreaView>;
}
