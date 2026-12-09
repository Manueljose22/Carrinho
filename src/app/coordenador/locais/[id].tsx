import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeftIcon } from 'phosphor-react-native';
import { useLocationsQuery, useUpdateLocationMutation } from '../../../features/coordenador/locais/hooks/locais-hooks';

const fieldClass = 'rounded-xl border border-slate-200 bg-white dark:bg-slate-900 px-3.5 py-3 text-sm text-slate-900 dark:text-slate-100';

export default function EditLocationScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: locations = [], isLoading: loading } = useLocationsQuery();
  const location = locations.find((item) => item.id === id);
  const updateLocation = useUpdateLocationMutation();
  const [name, setName] = useState(location?.name ?? '');
  const [address, setAddress] = useState(location?.address ?? '');
  const [pickup, setPickup] = useState(location?.pickup ?? '');
  const [instructions, setInstructions] = useState(location?.instructions ?? '');
  const [active, setActive] = useState(location?.active ?? true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!location) return;
    setName(location.name);
    setAddress(location.address);
    setPickup(location.pickup);
    setInstructions(location.instructions);
    setActive(location.active);
  }, [location?.id]);

  const save = async () => {
    if (!location) {
      Alert.alert('Local não encontrado', 'Este ponto de serviço já não está disponível.');
      router.back();
      return;
    }
    if (!name.trim() || !address.trim() || !pickup.trim()) {
      Alert.alert('Campos obrigatórios', 'Preencha o nome, a referência/localização e o ponto de recolha do carrinho.');
      return;
    }
    setSaving(true);
    try {
      const updated = await updateLocation.mutateAsync({ id: location.id, input: { name: name.trim(), address: address.trim(), pickup: pickup.trim(), instructions: instructions.trim(), active } });
      const message = updated.latitude !== null && updated.longitude !== null
        ? 'O ponto foi actualizado e tem localização disponível no mapa.'
        : 'O ponto foi actualizado, mas não foi possível identificar automaticamente as coordenadas. A lista e as direcções por endereço continuam disponíveis.';
      Alert.alert('Alterações guardadas', message, [{ text: 'Continuar', onPress: () => router.replace('/coordenador/locais' as never) }]);
    } catch (error) {
      Alert.alert('Erro ao actualizar ponto', error instanceof Error ? error.message : 'Não foi possível guardar as alterações.');
    } finally {
      setSaving(false);
    }
  };

  if (!location && loading) {
    return <SafeAreaView className="flex-1 items-center justify-center bg-slate-50 dark:bg-slate-950">
      <ActivityIndicator size="large" color="#2563EB" />
      <Text className="mt-3 text-sm text-slate-500 dark:text-slate-400">A carregar ponto de serviço...</Text>
    </SafeAreaView>;
  }

  if (!location) {
    return <SafeAreaView className="flex-1 items-center justify-center bg-slate-50 dark:bg-slate-950 px-6">
      <Text className="text-base font-semibold text-slate-800 dark:text-slate-200">Ponto de serviço não encontrado</Text>
      <Pressable onPress={() => router.back()} className="mt-4 rounded-lg bg-blue-600 px-4 py-3">
        <Text className="text-sm font-semibold text-white">Voltar</Text>
      </Pressable>
    </SafeAreaView>;
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950" edges={['top']}>
      <View className="flex-row items-center border-b border-slate-200 bg-white dark:bg-slate-900 px-4 py-3">
        <Pressable onPress={() => router.back()} className="mr-2 h-10 w-10 items-center justify-center rounded-full">
          <ArrowLeftIcon size={22} color="#0F172A" />
        </Pressable>
        <Text className="text-xl font-bold text-slate-900 dark:text-slate-100">Editar ponto de serviço</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 36 }} keyboardShouldPersistTaps="handled">
        <Text className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">Nome do ponto *</Text>
        <TextInput value={name} onChangeText={setName} placeholder="Nome do ponto" className={fieldClass} />
        <Text className="mb-2 mt-4 text-sm font-semibold text-slate-700 dark:text-slate-300">Endereço ou referência *</Text>
        <TextInput value={address} onChangeText={setAddress} placeholder="Endereço ou referência" className={fieldClass} />
        <Text className="mb-2 mt-4 text-sm font-semibold text-slate-700 dark:text-slate-300">Local de recolha do carrinho *</Text>
        <TextInput value={pickup} onChangeText={setPickup} placeholder="Local de recolha" className={fieldClass} />
        <Text className="mb-2 mt-4 text-sm font-semibold text-slate-700 dark:text-slate-300">Instruções (opcional)</Text>
        <TextInput value={instructions} onChangeText={setInstructions} placeholder="Orientações adicionais" multiline numberOfLines={4} textAlignVertical="top" className={`${fieldClass} min-h-24`} />

        <View className="mt-5 flex-row items-center justify-between rounded-xl border border-slate-200 bg-white dark:bg-slate-900 p-4">
          <View className="mr-3 flex-1">
            <Text className="text-sm font-semibold text-slate-800 dark:text-slate-200">Ponto activo</Text>
            <Text className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">Locais activos podem ser usados em novos turnos.</Text>
          </View>
          <Switch value={active} onValueChange={setActive} trackColor={{ false: '#CBD5E1', true: '#93C5FD' }} thumbColor={active ? '#2563EB' : '#F8FAFC'} />
        </View>

        <Pressable disabled={saving} onPress={() => void save()} className="mt-6 min-h-12 flex-row items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 active:bg-blue-700">
          {saving ? <ActivityIndicator color="#FFFFFF" /> : null}
          <Text className="text-sm font-bold text-white">{saving ? 'A guardar...' : 'Guardar alterações'}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
