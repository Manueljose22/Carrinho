import {
  ArrowRightIcon, BellIcon, CalendarCheckIcon, CalendarBlankIcon, ClockIcon, InfoIcon, MapPinIcon, MapTrifoldIcon, MegaphoneIcon, PushPinIcon, ShoppingCartIcon, UsersIcon,
} from 'phosphor-react-native';
import { useRouter } from 'expo-router';
import { ScrollView, Text, View, Pressable } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/src/constants/Colors';
import { SectionHeading } from '@/src/components/home/SectionHeading';
import { QuickAccessCard } from '@/src/components/home/QuickAccessCard';







export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: colors.background }} edges={['top']}>
      <StatusBar style="dark" />
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-7"
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-7 mt-2 flex-row items-center justify-between">
          <View className="flex-row items-center">
            <View className="mr-3 h-11 w-11 items-center justify-center rounded-2xl" style={{ backgroundColor: colors.primary }}>
              <ShoppingCartIcon size={23} color="#FFFFFF" weight="fill" />
            </View>
            <View>
              <Text className="text-xs font-medium" style={{ color: colors.secondary }}>
                Congregação Maianga
              </Text>
              <Text className="text-xl font-extrabold" style={{ color: colors.text }}>
                Carrinho
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => router.push('/avisos')}
            className="h-11 w-11 items-center justify-center rounded-full border"
            style={{ backgroundColor: colors.surface, borderColor: colors.outline }}
            accessibilityRole="button"
            accessibilityLabel="Abrir notificações"
          >
            <BellIcon size={21} color={colors.text} />
            <View className="absolute right-2 top-2 h-2 w-2 rounded-full" style={{ backgroundColor: colors.primary }} />
          </Pressable>
        </View>

        <View className="mb-6">
          <Text className="text-2xl font-extrabold" style={{ color: colors.text }}>
            Olá, Mateus
          </Text>
          <Text className="mt-1 text-sm" style={{ color: colors.secondary }}>
            Aqui está o resumo da tua atividade.
          </Text>
        </View>

        <SectionHeading title="O teu próximo turno" action="Ver agenda" onPress={() => router.push('/agenda')} />
        <View className="mb-7 overflow-hidden rounded-3xl" style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.outline }}>
          <View className="p-4">
            <View className="mb-4 flex-row items-center justify-between">
              <View className="flex-row items-center rounded-full px-3 py-1.5" style={{ backgroundColor: colors.successContainer }}>
                <View className="mr-2 h-2 w-2 rounded-full" style={{ backgroundColor: colors.success }} />
                <Text className="text-xs font-bold" style={{ color: colors.success }}>Confirmado · Hoje</Text>
              </View>
              <CalendarCheckIcon size={21} color={colors.success} weight="duotone" />
            </View>

            <Text className="text-2xl font-extrabold" style={{ color: colors.text }}>08:00 – 10:00</Text>
            <View className="mt-3 flex-row items-center">
              <MapPinIcon size={18} color={colors.primary} weight="fill" />
              <Text className="ml-2 text-sm font-semibold" style={{ color: colors.text }}>
                Praça da Independência
              </Text>
            </View>

            <View className="mt-4 rounded-2xl p-3" style={{ backgroundColor: colors.background }}>
              <View className="mb-2 flex-row items-center">
                <ClockIcon size={16} color={colors.secondary} />
                <Text className="ml-2 text-xs" style={{ color: colors.secondary }}>
                  Recolha do carrinho · 07:45
                </Text>
              </View>
              <View className="flex-row items-center">
                <MapPinIcon size={16} color={colors.secondary} />
                <Text className="ml-2 text-xs" style={{ color: colors.secondary }}>
                  Salão do Reino
                </Text>
              </View>
            </View>

            <View className="mt-4 flex-row items-center">
              <View className="h-8 w-8 items-center justify-center rounded-full" style={{ backgroundColor: colors.primaryContainer }}>
                <UsersIcon size={16} color={colors.primary} weight="fill" />
              </View>
              <View className="ml-2">
                <Text className="text-[11px]" style={{ color: colors.secondary }}>Parceiro</Text>
                <Text className="text-sm font-semibold" style={{ color: colors.text }}>Ana Paula</Text>
              </View>
            </View>
          </View>
          <Pressable
            onPress={() => router.push('/agenda')}
            className="flex-row items-center justify-center py-3.5"
            style={{ backgroundColor: colors.primaryContainer }}
          >
            <Text className="mr-2 text-sm font-bold" style={{ color: colors.primary }}>
              Ver detalhes do turno
            </Text>
            <ArrowRightIcon size={17} color={colors.primary} weight="bold" />
          </Pressable>
        </View>

        <SectionHeading title="Acesso rápido" />

        <View className="mb-7 flex-row gap-3">
          <QuickAccessCard
            icon={<CalendarBlankIcon size={22} color={colors.primary} weight="duotone" />}
            title="Escala semanal"
            subtitle="4 turnos livres"
            onPress={() => router.push('/agenda')}
          />

          <QuickAccessCard
            icon={<MapTrifoldIcon size={22} color={colors.primary} weight="duotone" />}
            title="Pontos de serviço"
            subtitle="5 locais activos"
            onPress={() => router.push('/locais')}
          />
        </View>

        <SectionHeading title="Avisos importantes" action="Ver todos" onPress={() => router.push('/avisos')} />
        <View className="gap-3">
          <Pressable
            onPress={() => router.push('/avisos')}
            className="flex-row rounded-2xl border p-4"
            style={{ backgroundColor: colors.surface, borderColor: colors.outline }}
          >
            <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl" style={{ backgroundColor: colors.warningContainer }}>
              <InfoIcon size={20} color={colors.warningText} weight="fill" />
            </View>
            <View className="flex-1">
              <View className="mb-1 flex-row items-center">
                <PushPinIcon size={13} color={colors.warningText} weight="fill" />
                <Text className="ml-1 text-[10px] font-bold uppercase tracking-wide" style={{ color: colors.warningText }}>
                  Alteração de escala · 06 Dez
                </Text>
              </View>
              <Text className="text-sm font-bold" style={{ color: colors.text }}>
                Obras junto ao Largo do Kinaxixi
              </Text>
              <Text className="mt-1 text-xs leading-5" style={{ color: colors.secondary }}>
                Consulta as alterações dos pontos de serviço para esta semana.
              </Text>
            </View>
            <ArrowRightIcon size={17} color={colors.secondary} />
          </Pressable>

          <Pressable
            onPress={() => router.push('/avisos')}
            className="flex-row rounded-2xl border p-4"
            style={{ backgroundColor: colors.surface, borderColor: colors.outline }}
          >
            <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl" style={{ backgroundColor: colors.primaryContainer }}>
              <MegaphoneIcon size={20} color={colors.primary} weight="duotone" />
            </View>
            <View className="flex-1">
              <View className="mb-1 flex-row items-center">
                <PushPinIcon size={13} color={colors.primary} weight="fill" />
                <Text className="ml-1 text-[10px] font-bold uppercase tracking-wide" style={{ color: colors.primary }}>
                  Importante · 03 Dez
                </Text>
              </View>
              <Text className="text-sm font-bold" style={{ color: colors.text }}>
                Novas publicações para Dezembro
              </Text>
              <Text className="mt-1 text-xs leading-5" style={{ color: colors.secondary }}>
                Informação sobre as publicações disponíveis para o mês.
              </Text>
            </View>
            <ArrowRightIcon size={17} color={colors.secondary} />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
