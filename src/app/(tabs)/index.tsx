import {
  ArrowRight,
  Bell,
  CalendarCheck,
  CalendarBlank,
  Clock,
  Info,
  MapPin,
  MapTrifold,
  Megaphone,
  PushPin,
  ShoppingCart,
  Users,
} from 'phosphor-react-native';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, Text, View, Pressable } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

const COLORS = {
  primary: '#2563EB',
  primaryDark: '#1E3A8A',
  primaryContainer: '#EFF6FF',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  text: '#0F172A',
  secondary: '#64748B',
  outline: '#E2E8F0',
  success: '#16A34A',
  successContainer: '#DCFCE7',
  successText: '#166534',
  warningContainer: '#FEF3C7',
  warningText: '#92400E',
};

function SectionHeading({
  title,
  action,
  onPress,
}: {
  title: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View className="mb-3 flex-row items-center justify-between">
      <Text className="text-base font-bold" style={{ color: COLORS.text }}>
        {title}
      </Text>
      {action ? (
        <Pressable onPress={onPress} className="flex-row items-center">
          <Text className="mr-1 text-sm font-semibold" style={{ color: COLORS.primary }}>
            {action}
          </Text>
          <ArrowRight size={15} color={COLORS.primary} weight="bold" />
        </Pressable>
      ) : null}
    </View>
  );
}

function QuickAccessCard({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="min-h-[116px] flex-1 rounded-2xl border p-4"
      style={{ backgroundColor: COLORS.surface, borderColor: COLORS.outline }}
    >
      <View className="mb-3 h-10 w-10 items-center justify-center rounded-xl" style={{ backgroundColor: COLORS.primaryContainer }}>
        {icon}
      </View>
      <Text className="text-sm font-bold" style={{ color: COLORS.text }}>{title}</Text>
      <Text className="mt-1 text-xs" style={{ color: COLORS.secondary }}>{subtitle}</Text>
    </Pressable>
  );
}

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: COLORS.background }} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-7"
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-7 mt-2 flex-row items-center justify-between">
          <View className="flex-row items-center">
            <View className="mr-3 h-11 w-11 items-center justify-center rounded-2xl" style={{ backgroundColor: COLORS.primary }}>
              <ShoppingCart size={23} color="#FFFFFF" weight="fill" />
            </View>
            <View>
              <Text className="text-xs font-medium" style={{ color: COLORS.secondary }}>
                Congregação Maianga
              </Text>
              <Text className="text-xl font-extrabold" style={{ color: COLORS.text }}>
                Carrinho
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => router.push('/avisos')}
            className="h-11 w-11 items-center justify-center rounded-full border"
            style={{ backgroundColor: COLORS.surface, borderColor: COLORS.outline }}
            accessibilityRole="button"
            accessibilityLabel="Abrir notificações"
          >
            <Bell size={21} color={COLORS.text} />
            <View className="absolute right-2 top-2 h-2 w-2 rounded-full" style={{ backgroundColor: COLORS.primary }} />
          </Pressable>
        </View>

        <View className="mb-6">
          <Text className="text-2xl font-extrabold" style={{ color: COLORS.text }}>
            Olá, Mateus
          </Text>
          <Text className="mt-1 text-sm" style={{ color: COLORS.secondary }}>
            Aqui está o resumo da tua atividade.
          </Text>
        </View>

        <SectionHeading title="O teu próximo turno" action="Ver agenda" onPress={() => router.push('/agenda')} />
        <View className="mb-7 overflow-hidden rounded-3xl" style={{ backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.outline }}>
          <View className="p-4">
            <View className="mb-4 flex-row items-center justify-between">
              <View className="flex-row items-center rounded-full px-3 py-1.5" style={{ backgroundColor: COLORS.successContainer }}>
                <View className="mr-2 h-2 w-2 rounded-full" style={{ backgroundColor: COLORS.success }} />
                <Text className="text-xs font-bold" style={{ color: COLORS.successText }}>Confirmado · Hoje</Text>
              </View>
              <CalendarCheck size={21} color={COLORS.success} weight="duotone" />
            </View>

            <Text className="text-2xl font-extrabold" style={{ color: COLORS.text }}>08:00 – 10:00</Text>
            <View className="mt-3 flex-row items-center">
              <MapPin size={18} color={COLORS.primary} weight="fill" />
              <Text className="ml-2 text-sm font-semibold" style={{ color: COLORS.text }}>
                Praça da Independência
              </Text>
            </View>

            <View className="mt-4 rounded-2xl p-3" style={{ backgroundColor: COLORS.background }}>
              <View className="mb-2 flex-row items-center">
                <Clock size={16} color={COLORS.secondary} />
                <Text className="ml-2 text-xs" style={{ color: COLORS.secondary }}>
                  Recolha do carrinho · 07:45
                </Text>
              </View>
              <View className="flex-row items-center">
                <MapPin size={16} color={COLORS.secondary} />
                <Text className="ml-2 text-xs" style={{ color: COLORS.secondary }}>
                  Salão do Reino
                </Text>
              </View>
            </View>

            <View className="mt-4 flex-row items-center">
              <View className="h-8 w-8 items-center justify-center rounded-full" style={{ backgroundColor: COLORS.primaryContainer }}>
                <Users size={16} color={COLORS.primary} weight="fill" />
              </View>
              <View className="ml-2">
                <Text className="text-[11px]" style={{ color: COLORS.secondary }}>Parceiro</Text>
                <Text className="text-sm font-semibold" style={{ color: COLORS.text }}>Ana Paula</Text>
              </View>
            </View>
          </View>
          <Pressable
            onPress={() => router.push('/agenda')}
            className="flex-row items-center justify-center py-3.5"
            style={{ backgroundColor: COLORS.primaryContainer }}
          >
            <Text className="mr-2 text-sm font-bold" style={{ color: COLORS.primary }}>
              Ver detalhes do turno
            </Text>
            <ArrowRight size={17} color={COLORS.primary} weight="bold" />
          </Pressable>
        </View>

        <SectionHeading title="Acesso rápido" />
        <View className="mb-7 flex-row gap-3">
          <QuickAccessCard
            icon={<CalendarBlank size={22} color={COLORS.primary} weight="duotone" />}
            title="Escala semanal"
            subtitle="4 turnos livres"
            onPress={() => router.push('/agenda')}
          />
          <QuickAccessCard
            icon={<MapTrifold size={22} color={COLORS.primary} weight="duotone" />}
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
            style={{ backgroundColor: COLORS.surface, borderColor: COLORS.outline }}
          >
            <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl" style={{ backgroundColor: COLORS.warningContainer }}>
              <Info size={20} color={COLORS.warningText} weight="fill" />
            </View>
            <View className="flex-1">
              <View className="mb-1 flex-row items-center">
                <PushPin size={13} color={COLORS.warningText} weight="fill" />
                <Text className="ml-1 text-[10px] font-bold uppercase tracking-wide" style={{ color: COLORS.warningText }}>
                  Alteração de escala · 06 Dez
                </Text>
              </View>
              <Text className="text-sm font-bold" style={{ color: COLORS.text }}>
                Obras junto ao Largo do Kinaxixi
              </Text>
              <Text className="mt-1 text-xs leading-5" style={{ color: COLORS.secondary }}>
                Consulta as alterações dos pontos de serviço para esta semana.
              </Text>
            </View>
            <ArrowRight size={17} color={COLORS.secondary} />
          </Pressable>

          <Pressable
            onPress={() => router.push('/avisos')}
            className="flex-row rounded-2xl border p-4"
            style={{ backgroundColor: COLORS.surface, borderColor: COLORS.outline }}
          >
            <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl" style={{ backgroundColor: COLORS.primaryContainer }}>
              <Megaphone size={20} color={COLORS.primary} weight="duotone" />
            </View>
            <View className="flex-1">
              <View className="mb-1 flex-row items-center">
                <PushPin size={13} color={COLORS.primary} weight="fill" />
                <Text className="ml-1 text-[10px] font-bold uppercase tracking-wide" style={{ color: COLORS.primary }}>
                  Importante · 03 Dez
                </Text>
              </View>
              <Text className="text-sm font-bold" style={{ color: COLORS.text }}>
                Novas publicações para Dezembro
              </Text>
              <Text className="mt-1 text-xs leading-5" style={{ color: COLORS.secondary }}>
                Informação sobre as publicações disponíveis para o mês.
              </Text>
            </View>
            <ArrowRight size={17} color={COLORS.secondary} />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
