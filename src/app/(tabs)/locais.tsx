import { useMemo, useState } from 'react';
import { Linking, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  MapPinIcon,
  MagnifyingGlassIcon,
  NavigationArrowIcon,
  PackageIcon,
  ListBulletsIcon,
  MapTrifoldIcon,
  CalendarBlankIcon,
} from 'phosphor-react-native';
import { useLocationStore } from '../../features/coordenador/locais/locais-store';
import { useShiftStore } from '../../features/coordenador/turnos/turnos-store';
import { EmptyState } from '../../components/states/InterfaceStates';

export default function ServicePointsScreen() {
  const router = useRouter();
  const locations = useLocationStore((state) => state.locations);
  const shifts = useShiftStore((state) => state.shifts);
  const [view, setView] = useState<'list' | 'map'>('list');
  const [search, setSearch] = useState('');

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

  const openDirections = (destination: string) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination + ', Luanda, Angola')}`;
    Linking.openURL(url).catch(() => {});
  };

  const getAvailableShiftCount = (locationId: string) => shifts.filter((shift) =>
    !shift.cancelled
    && shift.placeId === locationId
    && shift.publishers.length < shift.capacity
    && (shift.date > new Date().toISOString().slice(0, 10)
      || (shift.date === new Date().toISOString().slice(0, 10) && shift.end > new Date().toTimeString().slice(0, 5))),
  ).length;

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <View className="border-b border-slate-200 bg-white px-4 pb-4 pt-3">
        <View className="mb-3 flex-row items-center justify-between">
          <View>
            <Text className="text-xl font-bold text-slate-900">Pontos de serviço</Text>
            <Text className="mt-1 text-xs text-slate-500">Locais activos da congregação</Text>
          </View>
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
            placeholder="Pesquisar local ou endereço..."
            placeholderTextColor="#64748B"
            accessibilityLabel="Pesquisar pontos de serviço"
            className="ml-2 flex-1 py-0 text-sm text-slate-900"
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
        <View className="flex-1 justify-center px-5">
          <EmptyState
            title="Mapa ainda não disponível"
            description="Os pontos de serviço ainda não têm coordenadas geográficas registadas. Pode consultar a morada e abrir as direcções no Google Maps pela lista."
            icon={<MapTrifoldIcon size={28} color="#2563EB" />}
            action={{ label: 'Ver lista de locais', onPress: () => setView('list') }}
          />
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
            return (
              <View key={location.id} className="gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <View className="flex-row items-start justify-between gap-2">
                  <View className="flex-1">
                    <Text className="text-base font-semibold text-slate-900">{location.name}</Text>
                    <Text className="mt-1 text-sm leading-5 text-slate-500">{location.address}</Text>
                  </View>
                  <View className={`shrink-0 rounded-full px-2.5 py-1 ${availableCount > 0 ? 'bg-green-100' : 'bg-slate-100'}`}>
                    <Text className={`text-[10px] font-semibold ${availableCount > 0 ? 'text-green-800' : 'text-slate-600'}`}>
                      {availableCount > 0 ? `${availableCount} ${availableCount === 1 ? 'turno com vaga' : 'turnos com vagas'}` : 'Sem vagas'}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-center gap-2 rounded-md bg-slate-50 px-3 py-2.5">
                  <PackageIcon size={18} color="#2563EB" />
                  <View className="flex-1">
                    <Text className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Recolha do carrinho</Text>
                    <Text className="mt-0.5 text-sm text-slate-600">{location.pickup}</Text>
                  </View>
                </View>
                {location.instructions ? (
                  <Text className="text-xs leading-5 text-slate-500">{location.instructions}</Text>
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
                    onPress={() => openDirections(location.address)}
                    className="min-h-12 flex-1 flex-row items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 active:bg-blue-50"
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
