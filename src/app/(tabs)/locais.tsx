import { useMemo, useState } from 'react';
import { Linking, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MapPinIcon, MagnifyingGlassIcon, NavigationArrowIcon, PackageIcon, ListBulletsIcon, MapTrifoldIcon } from 'phosphor-react-native';

type ServicePoint = {
  id: string;
  name: string;
  address: string;
  pickup: string;
  availability: string;
  availabilityType: 'free' | 'partner';
  reference: string;
  coordinate: { latitude: number; longitude: number };
};

const servicePoints: ServicePoint[] = [
  {
    id: 'independencia',
    name: 'Praça da Independência',
    address: 'Av. Deolinda Rodrigues, junto à paragem central',
    pickup: 'Salão do Reino da Maianga',
    availability: '3 turnos livres',
    availabilityType: 'free',
    reference: 'PS-001',
    coordinate: { latitude: -8.82723, longitude: 13.24537 },
  },
  {
    id: 'kinaxixi',
    name: 'Largo do Kinaxixi',
    address: 'Entrada norte, em frente ao jardim',
    pickup: 'Salão do Reino da Maianga',
    availability: '1 parceiro',
    availabilityType: 'partner',
    reference: 'PS-002',
    coordinate: { latitude: -8.8168, longitude: 13.24 },
  },
  {
    id: 'marginal',
    name: 'Marginal de Luanda',
    address: 'Passeio marítimo, junto ao Porto de Luanda',
    pickup: 'Casa do Irmão António (Ingombota)',
    availability: '2 turnos livres',
    availabilityType: 'free',
    reference: 'PS-003',
    coordinate: { latitude: -8.8159, longitude: 13.2306 },
  },
];

const pickupCoordinate = { latitude: -8.82576, longitude: 13.22874 };

export default function ServicePointsScreen() {
  const router = useRouter();
  const [view, setView] = useState<'list' | 'map'>('list');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filteredPoints = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('pt-AO');
    if (!query) return servicePoints;
    return servicePoints.filter(point =>
      [point.name, point.address, point.pickup, point.reference]
        .some(value => value.toLocaleLowerCase('pt-AO').includes(query)),
    );
  }, [search]);

  const openDirections = (destination: string) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination + ', Luanda, Angola')}`;
    Linking.openURL(url).catch(() => {});
  };

  const openShifts = (point: ServicePoint) => {
    router.push({
      pathname: '/turno/[id]',
      params: { id: point.id === 'kinaxixi' ? 'kinaxixi' : 'demo' },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <View className="border-b border-slate-200 bg-white px-4 pb-4 pt-3">
        <View className="mb-3 flex-row items-center justify-between">
          <Text className="text-xl font-bold text-slate-900">Pontos de serviço</Text>
          <View className="flex-row rounded-lg bg-slate-100 p-1">
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: view === 'list' }}
              onPress={() => setView('list')}
              className={`min-h-9 flex-row items-center gap-1.5 rounded-md px-3 ${view === 'list' ? 'border border-slate-200 bg-white' : ''}`}
            >
              <ListBulletsIcon size={16} color={view === 'list' ? '#0F172A' : '#64748B'} />
              <Text className={`text-xs font-semibold ${view === 'list' ? 'text-slate-900' : 'text-slate-500'}`}>Lista</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: view === 'map' }}
              onPress={() => setView('map')}
              className={`min-h-9 flex-row items-center gap-1.5 rounded-md px-3 ${view === 'map' ? 'border border-slate-200 bg-white' : ''}`}
            >
              <MapTrifoldIcon size={16} color={view === 'map' ? '#0F172A' : '#64748B'} />
              <Text className={`text-xs font-semibold ${view === 'map' ? 'text-slate-900' : 'text-slate-500'}`}>Mapa</Text>
            </Pressable>
          </View>
        </View>

        <View className="h-12 flex-row items-center rounded-lg border border-slate-300 bg-slate-50 px-3">
          <MagnifyingGlassIcon size={19} color="#64748B" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Pesquisar local ou referência..."
            placeholderTextColor="#64748B"
            accessibilityLabel="Pesquisar pontos de serviço"
            className="ml-2 flex-1 py-0 text-sm text-slate-900"
            returnKeyType="search"
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')} accessibilityLabel="Limpar pesquisa">
              <Text className="px-1 text-sm font-semibold text-blue-600">Limpar</Text>
            </Pressable>
          )}
        </View>
      </View>

      {view === 'map' ? (
        <View className="flex-1 p-4">
          <View className="flex-1 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <MapView
              style={{ flex: 1 }}
              initialRegion={{
                latitude: -8.822,
                longitude: 13.238,
                latitudeDelta: 0.035,
                longitudeDelta: 0.035,
              }}
              showsUserLocation={false}
              showsCompass
              toolbarEnabled
            >
              {filteredPoints.map(point => (
                <Marker
                  key={point.id}
                  coordinate={point.coordinate}
                  title={point.name}
                  description={point.reference}
                  onPress={() => setSelectedId(point.id)}
                />
              ))}
              <Marker
                coordinate={pickupCoordinate}
                title="Área de referência do local de recolha"
                description="Confirme o endereço exacto com o responsável local."
                pinColor="#F59E0B"
              />
            </MapView>
            <View className="border-t border-slate-200 bg-white px-3 py-2.5">
              <View className="flex-row flex-wrap items-center gap-x-4 gap-y-2">
                <View className="flex-row items-center gap-1.5">
                  <View className="h-3 w-3 rounded-full bg-blue-600" />
                  <Text className="text-xs text-slate-600">Ponto de serviço</Text>
                </View>
                <View className="flex-row items-center gap-1.5">
                  <View className="h-3 w-3 rounded-full bg-amber-500" />
                  <Text className="text-xs text-slate-600">Recolha (área aproximada)</Text>
                </View>
              </View>
            </View>
          </View>
          {selectedId && (
            <View className="mt-3 rounded-lg border border-slate-200 bg-white p-3">
              <Text className="font-semibold text-slate-900">{servicePoints.find(point => point.id === selectedId)?.name}</Text>
              <Pressable onPress={() => openDirections(servicePoints.find(point => point.id === selectedId)!.name)} className="mt-2 min-h-11 items-center justify-center rounded-lg bg-blue-600">
                <Text className="font-semibold text-white">Obter direcções</Text>
              </Pressable>
            </View>
          )}
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 28, gap: 12 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {filteredPoints.map(point => (
            <View key={point.id} className="gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <View className="flex-row items-start justify-between gap-2">
                <View className="flex-1">
                  <Text className="text-base font-semibold text-slate-900">{point.name}</Text>
                  <Text className="mt-1 text-sm leading-5 text-slate-500">{point.address}</Text>
                  <Text className="mt-1 text-[11px] font-medium text-slate-400">Referência: {point.reference}</Text>
                </View>
                <View className={`shrink-0 rounded-full px-2.5 py-1 ${point.availabilityType === 'free' ? 'bg-green-100' : 'bg-amber-100'}`}>
                  <Text className={`text-[10px] font-semibold ${point.availabilityType === 'free' ? 'text-green-800' : 'text-amber-800'}`}>{point.availability}</Text>
                </View>
              </View>

              <View className="flex-row items-center gap-2 rounded-md bg-slate-50 px-3 py-2.5">
                <PackageIcon size={18} color="#2563EB" />
                <Text className="flex-1 text-sm text-slate-600">Recolha: {point.pickup}</Text>
              </View>

              <View className="flex-row gap-2 pt-1">
                <Pressable
                  onPress={() => openShifts(point)}
                  className="min-h-12 flex-1 items-center justify-center rounded-lg bg-blue-600 px-3 active:bg-blue-800"
                >
                  <Text className="text-center text-xs font-semibold text-white">Ver turnos</Text>
                </Pressable>
                <Pressable
                  onPress={() => openDirections(point.name)}
                  className="min-h-12 flex-1 flex-row items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 active:bg-blue-50"
                >
                  <NavigationArrowIcon size={17} color="#2563EB" />
                  <Text className="text-xs font-semibold text-blue-600">Direcções</Text>
                </Pressable>
              </View>
            </View>
          ))}

          {filteredPoints.length === 0 && (
            <View className="items-center rounded-xl border border-slate-200 bg-white px-6 py-10">
              <MapPinIcon size={30} color="#94A3B8" />
              <Text className="mt-3 text-base font-semibold text-slate-800">Nenhum local encontrado</Text>
              <Text className="mt-1 text-center text-sm leading-5 text-slate-500">Experimente pesquisar por outro nome ou referência.</Text>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
