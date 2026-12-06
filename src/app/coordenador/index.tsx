import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeftIcon, CalendarBlankIcon, MapPinIcon, UsersThreeIcon,
  MegaphoneIcon, PlusIcon, CaretRightIcon, UserPlusIcon,
} from 'phosphor-react-native';

const tools = [
  {
    title: 'Gerir turnos',
    description: 'Criar, editar e gerir inscrições',
    detail: '18 turnos esta semana',
    icon: CalendarBlankIcon,
    route: '/coordenador/turnos/index',
  },
  {
    title: 'Gerir pontos de serviço',
    description: 'Locais e pontos de recolha',
    detail: '5 pontos activos',
    icon: MapPinIcon,
    route: '/coordenador/locais',
  },
  {
    title: 'Gerir publicadores',
    description: 'Membros, funções e convites',
    detail: '32 activos · 2 convites pendentes',
    icon: UsersThreeIcon,
    route: '/coordenador/publicadores',
  },
  {
    title: 'Gerir avisos',
    description: 'Publicar, fixar e arquivar avisos',
    detail: 'Quadro de comunicação',
    icon: MegaphoneIcon,
    route: '/coordenador/avisos/index',
  },
];

export default function CoordinatorDashboardScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <View className="border-b border-slate-200 bg-white px-4 pb-4 pt-2">
        <View className="mb-3 flex-row items-center">
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Voltar ao perfil"
            className="mr-2 h-10 w-10 items-center justify-center rounded-full active:bg-slate-100"
          >
            <ArrowLeftIcon size={23} color="#0F172A" />
          </Pressable>
          <View className="flex-1">
            <Text className="text-xs font-medium text-slate-500">Congregação Maianga</Text>
            <Text className="text-xl font-bold text-slate-900">Área do Coordenador</Text>
          </View>
          <Pressable
            onPress={() => router.push('/coordenador/turnos/novo' as never)}
            className="h-11 w-11 items-center justify-center rounded-xl bg-blue-600 active:bg-blue-700"
            accessibilityRole="button"
            accessibilityLabel="Criar turno"
          >
            <PlusIcon size={22} color="#FFFFFF" weight="bold" />
          </Pressable>
        </View>

        <View className="flex-row gap-3">
          <View className="flex-1 rounded-xl bg-blue-50 p-3">
            <Text className="text-2xl font-bold text-blue-900">18</Text>
            <Text className="mt-1 text-xs text-blue-900">Turnos esta semana</Text>
          </View>
          <View className="flex-1 rounded-xl bg-white p-3 border border-slate-200">
            <Text className="text-2xl font-bold text-slate-900">14</Text>
            <Text className="mt-1 text-xs text-slate-500">Com 2 publicadores</Text>
          </View>
          <View className="flex-1 rounded-xl bg-amber-50 p-3">
            <Text className="text-2xl font-bold text-amber-800">3</Text>
            <Text className="mt-1 text-xs text-amber-800">Precisam parceiro</Text>
          </View>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 12 }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="mb-1 text-base font-bold text-slate-900">Ferramentas de gestão</Text>

        {tools.map((item) => {
          const Icon = item.icon;
          return (
            <Pressable
              key={item.title}
              onPress={() => router.push(item.route as never)}
              className="flex-row items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 active:border-blue-300 active:bg-blue-50"
            >
              <View className="h-12 w-12 items-center justify-center rounded-xl bg-blue-50">
                <Icon size={24} color="#2563EB" weight="duotone" />
              </View>
              <View className="min-w-0 flex-1">
                <Text className="text-base font-semibold text-slate-900">{item.title}</Text>
                <Text className="mt-1 text-sm text-slate-500">{item.description}</Text>
                <Text className="mt-1 text-xs font-medium text-blue-700">{item.detail}</Text>
              </View>
              <CaretRightIcon size={20} color="#94A3B8" />
            </Pressable>
          );
        })}

        <View className="mt-3 gap-3">
          <View className="flex-row items-center justify-between">
            <Text className="text-base font-bold text-slate-900">A precisar de parceiro</Text>
            <Pressable onPress={() => router.push('/coordenador/turnos/index')} className="flex-row items-center">
              <Text className="text-sm font-semibold text-blue-600">Ver todos</Text>
              <CaretRightIcon size={16} color="#2563EB" />
            </Pressable>
          </View>

          <View className="rounded-xl border border-amber-200 bg-white p-4">
            <View className="flex-row items-center justify-between">
              <View className="rounded-full bg-amber-50 px-2.5 py-1">
                <Text className="text-xs font-semibold text-amber-800">Hoje · 10:00–12:00</Text>
              </View>
              <Text className="text-xs font-semibold text-amber-800">1/2 inscritos</Text>
            </View>
            <Text className="mt-3 text-base font-semibold text-slate-900">Largo do Kinaxixi</Text>
            <Text className="mt-1 text-sm text-slate-500">João Baptista · Falta 1 parceiro</Text>
            <Pressable
              onPress={() => router.push('/coordenador/turnos/index')}
              className="mt-4 min-h-11 flex-row items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 active:bg-blue-700"
            >
              <UserPlusIcon size={18} color="#FFFFFF" />
              <Text className="text-sm font-semibold text-white">Gerir inscrições</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
