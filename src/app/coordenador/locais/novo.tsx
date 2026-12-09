import { useRouter } from 'expo-router';
import { ArrowLeftIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCreateLocationMutation } from '../../../features/coordenador/locais/hooks/locais-hooks';

const fieldClass = 'rounded-xl border border-slate-200 bg-white dark:bg-slate-900 px-3.5 py-3 text-sm text-slate-900 dark:text-slate-100';

export default function NewLocationScreen() {
  const router = useRouter();
  const createLocation = useCreateLocationMutation();
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [pickup, setPickup] = useState('');
  const [instructions, setInstructions] = useState('');
  const [active, setActive] = useState(true);
  const saving = createLocation.isPending;

  const save = async () => {
    if (!name.trim() || !address.trim() || !pickup.trim()) {
      Alert.alert('Campos obrigatórios', 'Preencha o nome, a referência/localização e o ponto de recolha do carrinho.');
      return;
    }
    try {
      const created = await createLocation.mutateAsync({ name: name.trim(), address: address.trim(), pickup: pickup.trim(), instructions: instructions.trim(), active });
      const message = created.latitude !== null && created.longitude !== null
        ? 'O ponto foi guardado e a localização foi identificada para aparecer no mapa.'
        : 'O ponto foi guardado, mas não foi possível identificar automaticamente as coordenadas. A lista e as direcções por endereço continuam disponíveis.';
      Alert.alert('Ponto criado', message, [{ text: 'Continuar', onPress: () => router.replace('/coordenador/locais' as never) }]);
    } catch (error) {
      Alert.alert('Erro ao criar ponto', error instanceof Error ? error.message : 'Não foi possível guardar o ponto de serviço.');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950" edges={['top']}>
      <View className="flex-row items-center border-b border-slate-200 bg-white dark:bg-slate-900 px-4 py-3">
        <Pressable onPress={() => router.back()} className="mr-2 h-10 w-10 items-center justify-center rounded-full">
          <ArrowLeftIcon size={22} color="#0F172A" />
        </Pressable>
        <Text className="text-xl font-bold text-slate-900 dark:text-slate-100">Novo ponto de serviço</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 36 }} keyboardShouldPersistTaps="handled">
        <Text className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">Nome do ponto *</Text>
        <TextInput value={name} onChangeText={setName} placeholder="Ex.: Praça da Independência" className={fieldClass} />
        <Text className="mb-2 mt-4 text-sm font-semibold text-slate-700 dark:text-slate-300">Endereço ou referência *</Text>
        <TextInput value={address} onChangeText={setAddress} placeholder="Ex.: Av. Deolinda Rodrigues" className={fieldClass} />
        <Text className="mb-2 mt-4 text-sm font-semibold text-slate-700 dark:text-slate-300">Local de recolha do carrinho *</Text>
        <TextInput value={pickup} onChangeText={setPickup} placeholder="Ex.: Salão do Reino da Maianga" className={fieldClass} />
        <Text className="mb-2 mt-4 text-sm font-semibold text-slate-700 dark:text-slate-300">Instruções (opcional)</Text>
        <TextInput value={instructions} onChangeText={setInstructions} placeholder="Orientações adicionais para os publicadores" multiline numberOfLines={4} textAlignVertical="top" className={`${fieldClass} min-h-24`} />

        <View className="mt-5 flex-row items-center justify-between rounded-xl border border-slate-200 bg-white dark:bg-slate-900 p-4">
          <View className="mr-3 flex-1">
            <Text className="text-sm font-semibold text-slate-800 dark:text-slate-200">Ponto activo</Text>
            <Text className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">Locais activos podem ser usados em novos turnos.</Text>
          </View>
          <Switch value={active} onValueChange={setActive} trackColor={{ false: '#CBD5E1', true: '#93C5FD' }} thumbColor={active ? '#2563EB' : '#F8FAFC'} />
        </View>

        <Pressable disabled={saving} onPress={() => void save()} className="mt-6 min-h-12 flex-row items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 active:bg-blue-700">
          {saving ? <ActivityIndicator color="#FFFFFF" /> : null}
          <Text className="text-sm font-bold text-white">{saving ? 'A guardar...' : 'Guardar ponto'}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
