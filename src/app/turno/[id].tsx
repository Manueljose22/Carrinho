import { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';
import {
  ArrowLeftIcon,
  CalendarBlankIcon,
  MapPinIcon,
  UserPlusIcon,
  WarningCircleIcon,
} from 'phosphor-react-native';

const SERVICE_POINT = {
  latitude: -8.8168,
  longitude: 13.24,
};

const PICKUP_SEARCH = 'Salão do Reino das Testemunhas de Jeová Maianga Luanda';

export default function ShiftDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [joined, setJoined] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  const isKinaxixi = id === 'kinaxixi';
  const serviceName = isKinaxixi ? 'Largo do Kinaxixi' : 'Ponto de serviço';
  const serviceAddress = isKinaxixi
    ? 'Largo do Kinaxixi, Ingombota, Luanda'
    : 'Local de serviço a confirmar';

  const openPickupInMaps = async () => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PICKUP_SEARCH)}`;
    await Linking.openURL(url);
  };

  const joinShift = () => {
    Alert.alert(
      'Inscrição de demonstração',
      'A inscrição será ligada à escala publicada quando a aplicação estiver conectada à base de dados.',
      [{ text: 'OK', onPress: () => setJoined(true) }],
    );
  };

  const askCancel = () => {
    Alert.alert(
      'Cancelar inscrição?',
      'O seu parceiro será notificado para que outro publicador possa ocupar a vaga.',
      [
        { text: 'Manter inscrição', style: 'cancel' },
        {
          text: 'Confirmar cancelamento',
          style: 'destructive',
          onPress: () => setCancelled(true),
        },
      ],
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <View className="flex-row items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
        <View className="flex-row items-center">
          <Pressable onPress={() => router.back()} className="mr-2 h-11 w-11 items-center justify-center rounded-full active:bg-slate-100" accessibilityLabel="Voltar para a escala">
            <ArrowLeftIcon size={23} color="#0F172A" />
          </Pressable>
          <Text className="text-lg font-semibold text-slate-900">Detalhes do turno</Text>
        </View>
        <View className="rounded-full bg-amber-100 px-3 py-1.5">
          <Text className="text-xs font-semibold text-amber-800">{joined ? 'Inscrito' : cancelled ? 'Cancelado' : '1 vaga'}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        <View className="rounded-xl border border-slate-200 bg-white p-4">
          <View className="flex-row items-center">
            <View className="mr-3 h-11 w-11 items-center justify-center rounded-lg bg-blue-50">
              <CalendarBlankIcon size={24} color="#2563EB" />
            </View>
            <View>
              <Text className="text-xs font-medium text-slate-500">Terça-feira, 08 Dezembro</Text>
              <Text className="mt-1 text-xl font-bold text-slate-900">10:00 – 12:00</Text>
            </View>
          </View>
          <View className="mt-4 flex-row border-t border-slate-200 pt-3">
            <MapPinIcon size={21} color="#2563EB" />
            <View className="ml-2 flex-1">
              <Text className="text-base font-semibold text-slate-900">{serviceName}</Text>
              <Text className="mt-1 text-sm leading-5 text-slate-500">{serviceAddress}</Text>
            </View>
          </View>
        </View>

        <View className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
          <View className="mb-2 flex-row items-center justify-between">
            <Text className="text-base font-semibold text-slate-900">Publicadores inscritos</Text>
            <Text className="text-xs font-medium text-slate-500">{joined ? '2 / 2 vagas' : '1 / 2 vagas'}</Text>
          </View>
          <View className="flex-row items-center border-b border-slate-200 py-3">
            <View className="h-10 w-10 items-center justify-center rounded-full bg-blue-100">
              <Text className="text-xs font-bold text-blue-900">JB</Text>
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-base font-medium text-slate-900">João Baptista</Text>
              <Text className="text-xs text-slate-500">Publicador</Text>
            </View>
            <Text className="text-xs font-semibold text-blue-600">Confirmado</Text>
          </View>
          <View className="flex-row items-center py-3">
            <View className="h-10 w-10 items-center justify-center rounded-full border border-dashed border-slate-300">
              <UserPlusIcon size={20} color="#64748B" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-sm font-medium text-slate-900">{joined ? 'A sua inscrição está registada (demonstração)' : 'Vaga disponível para parceiro'}</Text>
              <Text className="mt-1 text-xs text-slate-500">Junte-se a João Baptista neste turno</Text>
            </View>
          </View>
        </View>

        <View className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
          <Text className="text-base font-semibold text-slate-900">Local de recolha do carrinho</Text>
          <View className="mt-3 flex-row">
            <WarningCircleIcon size={21} color="#92400E" />
            <View className="ml-2 flex-1">
              <Text className="text-sm font-medium text-slate-900">Salão do Reino da Maianga — Sala de Apoio</Text>
              <Text className="mt-1 text-sm leading-5 text-slate-500">Recolher o carrinho n.º 2 até às 09:45. Verificar se há folhetos suficientes antes de sair.</Text>
            </View>
          </View>

          <View className="mt-3 overflow-hidden rounded-lg border border-slate-200">
            <MapView
              style={{ height: 220, width: '100%' }}
              initialRegion={{
                ...SERVICE_POINT,
                latitudeDelta: 0.012,
                longitudeDelta: 0.012,
              }}
              showsUserLocation={false}
              showsCompass
              toolbarEnabled
            >
              <Marker
                coordinate={SERVICE_POINT}
                title={serviceName}
                description="Ponto de serviço — Largo do Kinaxixi, Luanda"
              />
            </MapView>
          </View>
          <Text className="mt-2 text-xs leading-4 text-slate-500">
            Mapa real com a localização do ponto de serviço. A posição exacta do salão de recolha ainda precisa de confirmação.
          </Text>
          <Pressable onPress={openPickupInMaps} className="mt-3 min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4">
            <Text className="text-sm font-semibold text-blue-600">Procurar salão de recolha no Google Maps</Text>
          </Pressable>
        </View>

        <View className="mt-5 gap-3">
          {!joined && !cancelled && (
            <Pressable onPress={joinShift} className="min-h-12 flex-row items-center justify-center rounded-lg bg-blue-600 px-5">
              <UserPlusIcon size={20} color="#FFFFFF" />
              <Text className="ml-2 text-sm font-semibold text-white">Juntar-se como parceiro</Text>
            </Pressable>
          )}
          {joined && !cancelled && (
            <Pressable onPress={askCancel} className="min-h-12 items-center justify-center rounded-lg border border-red-300 bg-red-50 px-5">
              <Text className="text-sm font-semibold text-red-700">Cancelar inscrição</Text>
            </Pressable>
          )}
          {cancelled && (
            <View className="min-h-12 items-center justify-center rounded-lg bg-slate-100">
              <Text className="text-sm font-semibold text-slate-600">Inscrição cancelada (demonstração)</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
