import { useMemo, useState } from 'react';
import { Linking, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import MapView, { Marker } from 'react-native-maps';
import {
  MapPinIcon,
  MagnifyingGlassIcon,
  NavigationArrowIcon,
  PackageIcon,
  ListBulletsIcon,
  MapTrifoldIcon,
  CalendarBlankIcon,
  XIcon,
} from 'phosphor-react-native';
import { useLocationsQuery } from '../../features/coordenador/locais/hooks/locais-hooks';
import { useShiftsRangeQuery } from '../../features/shifts/hooks/shifts-hooks';
import { EmptyState } from '../../components/states/InterfaceStates';

const LUANDA_REGION = {
  latitude: -8.8383,
  longitude: 13.2344,
  latitudeDelta: 0.12,
  longitudeDelta: 0.12,
};

export default function ServicePointsScreen() {
  const router = useRouter();
  const { data: locations = [] } = useLocationsQuery();
  const shiftsFrom = useMemo(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  }, []);
  const shiftsTo = useMemo(() => {
    const date = new Date(shiftsFrom);
    date.setDate(date.getDate() + 90);
    return date;
  }, [shiftsFrom]);
  const shiftsQuery = useShiftsRangeQuery(shiftsFrom, shiftsTo);
  const shifts = shiftsQuery.data ?? [];
  const [view, setView] = useState<'list' | 'map'>('list');
  const [search, setSearch] = useState('');
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);

  const activeLocations = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('pt-AO');
    return locations
      .filter((location) => location.active)
      .filter((location) => (
        !query
        || [location.name, location.address, location.pickup]
          .some((value) => value.toLocaleLowerCase('pt-AO').includes(query))
      ))
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-AO'));
  }, [locations, search]);

  const mappedLocations = activeLocations.filter((location) =>
    typeof location.latitude === 'number'
    && typeof location.longitude === 'number'
    && Number.isFinite(location.latitude)
    && Number.isFinite(location.longitude),
  );

  const selectedLocation = mappedLocations.find((location) => location.id === selectedLocationId) ?? null;

  const mapRegion = mappedLocations.length > 0
    ? {
        latitude: mappedLocations[0].latitude as number,
        longitude: mappedLocations[0].longitude as number,
        latitudeDelta: 0.08,
        longitudeDelta: 0.08,
      }
    : LUANDA_REGION;

  const openDirections = (destination: string, latitude?: number | null, longitude?: number | null) => {
    const target = typeof latitude === 'number' && typeof longitude === 'number'
      ? `${latitude},${longitude}`
      : `${destination}, Luanda, Angola`;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(target)}`;
    Linking.openURL(url).catch(() => {});
  };

  const getAvailableShiftCount = (locationId: string) => shifts.filter((shift) =>
    shift.service_point_id === locationId
    && shift.status === 'open'
    && new Date(shift.ends_at).getTime() > Date.now()
    && shift.availableSpots > 0,
  ).length;

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950" edges={['top']}>
      <View className="border-b border-slate-200 bg-white dark:bg-slate-900 px-4 pb-4 pt-3">
        <View className="mb-3 flex-row items-center justify-between">
          <View>
            <Text className="text-xl font-bold text-slate-900 dark:text-slate-100">Pontos de serviço</Text>
            <Text className="mt-1 text-xs text-slate-500 dark:text-slate-400">Locais activos da congregação</Text>
          </View>
          <View className="flex-row rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: view === 'list' }}
              onPress={() => setView('list')}
              className={`min-h-9 flex-row items-center gap-1.5 rounded-md px-3 ${view === 'list' ? 'border border-slate-200 bg-white dark:bg-slate-900' : ''}`}
            >
              <ListBulletsIcon size={16} color={view === 'list' ? '#0F172A' : '#64748B'} />
              <Text className={`text-xs font-semibold ${view === 'list' ? 'text-slate-900 dark:text-slate-100' : 'text-slate-500 dark:text-slate-400'}`}>Lista</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: view === 'map' }}
              onPress={() => {
                setSelectedLocationId(null);
                setView('map');
              }}
              className={`min-h-9 flex-row items-center gap-1.5 rounded-md px-3 ${view === 'map' ? 'border border-slate-200 bg-white dark:bg-slate-900' : ''}`}
            >
              <MapTrifoldIcon size={16} color={view === 'map' ? '#0F172A' : '#64748B'} />
              <Text className={`text-xs font-semibold ${view === 'map' ? 'text-slate-900 dark:text-slate-100' : 'text-slate-500 dark:text-slate-400'}`}>Mapa</Text>
            </Pressable>
          </View>
        </View>

        <View className="h-12 flex-row items-center rounded-lg border border-slate-300 bg-slate-50 dark:bg-slate-950 px-3">
          <MagnifyingGlassIcon size={19} color="#64748B" />
          <TextInput
            value={search}
            onChangeText={(value) => {
              setSearch(value);
              setSelectedLocationId(null);
            }}
            placeholder="Pesquisar local ou endereço..."
            placeholderTextColor="#64748B"
            accessibilityLabel="Pesquisar pontos de serviço"
            className="ml-2 flex-1 py-0 text-sm text-slate-900 dark:text-slate-100"
            returnKeyType="search"
          />
          {search.length > 0 ? (
            <Pressable onPress={() => setSearch('')} accessibilityLabel="Limpar pesquisa">
              <Text className="px-1 text-sm font-semibold text-blue-600">Limpar</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {view === 'map' ? (
        <View className="flex-1">
          <MapView
            style={{ flex: 1 }}
            initialRegion={mapRegion}
            showsUserLocation={false}
            showsCompass
            toolbarEnabled={false}
          >
            {mappedLocations.map((location) => (
              <Marker
                key={location.id}
                coordinate={{
                  latitude: location.latitude as number,
                  longitude: location.longitude as number,
                }}
                title={location.name}
                description={location.address}
                pinColor={selectedLocationId === location.id ? '#1D4ED8' : '#2563EB'}
                onPress={() => setSelectedLocationId(location.id)}
              />
            ))}
          </MapView>

          <View className="absolute left-3 right-3 top-3 rounded-lg bg-white dark:bg-slate-900/95 px-3 py-2">
            <Text className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {mappedLocations.length} {mappedLocations.length === 1 ? 'ponto localizado' : 'pontos localizados'}
              {mappedLocations.length < activeLocations.length
                ? ` · ${activeLocations.length - mappedLocations.length} sem coordenadas`
                : ''}
            </Text>
            {mappedLocations.length === 0 ? (
              <Text className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                O mapa abriu, mas os pontos ainda não têm coordenadas guardadas. Use a lista para abrir as direcções enquanto corrigimos a localização.
              </Text>
            ) : (
              <Text className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">Mapa © OpenStreetMap contributors</Text>
            )}
          </View>

          {selectedLocation ? (
            <View className="absolute bottom-4 left-3 right-3 rounded-xl border border-slate-200 bg-white dark:bg-slate-900 p-4 shadow-lg">
              <View className="flex-row items-start justify-between">
                <View className="mr-2 flex-1">
                  <Text className="text-base font-semibold text-slate-900 dark:text-slate-100">{selectedLocation.name}</Text>
                  <Text className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">{selectedLocation.address}</Text>
                </View>
                <Pressable onPress={() => setSelectedLocationId(null)} accessibilityLabel="Fechar detalhes do ponto">
                  <XIcon size={20} color="#64748B" />
                </Pressable>
              </View>
              <View className="mt-3 flex-row gap-2">
                <Pressable
                  onPress={() => router.push('/agenda')}
                  className="min-h-11 flex-1 flex-row items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3"
                >
                  <CalendarBlankIcon size={16} color="#FFFFFF" />
                  <Text className="text-xs font-semibold text-white">Ver agenda</Text>
                </Pressable>
                <Pressable
                  onPress={() => openDirections(selectedLocation.address, selectedLocation.latitude, selectedLocation.longitude)}
                  className="min-h-11 flex-1 flex-row items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white dark:bg-slate-900 px-3"
                >
                  <NavigationArrowIcon size={16} color="#2563EB" />
                  <Text className="text-xs font-semibold text-blue-600">Direcções</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 28, gap: 12 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {activeLocations.map((location) => {
            const availableCount = getAvailableShiftCount(location.id);
            const availabilityLabel = shiftsQuery.isLoading
              ? 'A carregar...'
              : shiftsQuery.isError
                ? 'Indisponível'
                : availableCount > 0
                  ? `${availableCount} ${availableCount === 1 ? 'turno com vaga' : 'turnos com vagas'}`
                  : 'Sem vagas';
            return (
              <View key={location.id} className="gap-3 rounded-xl border border-slate-200 bg-white dark:bg-slate-900 p-4">
                <View className="flex-row items-start justify-between gap-2">
                  <View className="flex-1">
                    <Text className="text-base font-semibold text-slate-900 dark:text-slate-100">{location.name}</Text>
                    <Text className="mt-1 text-sm leading-5 text-slate-500 dark:text-slate-400">{location.address}</Text>
                  </View>
                  <View className={`shrink-0 rounded-full px-2.5 py-1 ${availableCount > 0 && !shiftsQuery.isLoading && !shiftsQuery.isError ? 'bg-green-100' : 'bg-slate-100 dark:bg-slate-800'}`}>
                    <Text className={`text-[10px] font-semibold ${availableCount > 0 && !shiftsQuery.isLoading && !shiftsQuery.isError ? 'text-green-800' : 'text-slate-600 dark:text-slate-300'}`}>
                      {availabilityLabel}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-center gap-2 rounded-md bg-slate-50 dark:bg-slate-950 px-3 py-2.5">
                  <PackageIcon size={18} color="#2563EB" />
                  <View className="flex-1">
                    <Text className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Recolha do carrinho</Text>
                    <Text className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">{location.pickup}</Text>
                  </View>
                </View>
                {location.instructions ? (
                  <Text className="text-xs leading-5 text-slate-500 dark:text-slate-400">{location.instructions}</Text>
                ) : null}

                <View className="flex-row gap-2 pt-1">
                  <Pressable
                    onPress={() => router.push('/agenda')}
                    className="min-h-12 flex-1 flex-row items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 active:bg-blue-800"
                  >
                    <CalendarBlankIcon size={17} color="#FFFFFF" />
                    <Text className="text-center text-xs font-semibold text-white">Ver agenda</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => openDirections(location.address, location.latitude, location.longitude)}
                    className="min-h-12 flex-1 flex-row items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white dark:bg-slate-900 px-3 active:bg-blue-50"
                  >
                    <NavigationArrowIcon size={17} color="#2563EB" />
                    <Text className="text-xs font-semibold text-blue-600">Direcções</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}

          {activeLocations.length === 0 ? (
            <EmptyState
              title={search.trim() ? 'Nenhum local encontrado' : 'Sem pontos de serviço activos'}
              description={search.trim() ? 'Experimente pesquisar por outro nome ou endereço.' : 'Quando o Coordenador activar pontos de serviço, eles aparecerão aqui.'}
              icon={<MapPinIcon size={27} color="#2563EB" />}
              action={search.trim() ? { label: 'Limpar pesquisa', onPress: () => setSearch('') } : undefined}
            />
          ) : null}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
