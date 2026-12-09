import { useEffect } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {ArrowLeftIcon,BellRingingIcon,CalendarCheckIcon,MegaphoneIcon,ShoppingCartIcon,WarningCircleIcon,} from 'phosphor-react-native';
import { useNotificationStore } from '../features/notificacoes/notificacoes-store';
import type { NotificationPreferences } from '../features/notificacoes/notificacoes-types';

type PreferenceRowProps = {
  title: string;
  description: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

function PreferenceRow({ title, description, value, onChange }: PreferenceRowProps) {
  return (
    <View className="min-h-[72px] flex-row items-center justify-between gap-3 px-4 py-3">
      <View className="flex-1">
        <Text className="text-sm font-medium text-slate-900 dark:text-slate-100">{title}</Text>
        <Text className="mt-1 text-xs leading-4 text-slate-500 dark:text-slate-400">{description}</Text>
      </View>
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: value }}
        accessibilityLabel={title}
        onPress={() => onChange(!value)}
        className={`h-7 w-12 justify-center rounded-full px-1 ${value ? 'bg-blue-600' : 'bg-slate-300'}`}
      >
        <View className={`h-5 w-5 rounded-full bg-white dark:bg-slate-900 ${value ? 'self-end' : 'self-start'}`} />
      </Pressable>
    </View>
  );
}

function PreviewCard({icon, tone,time,title,message}: {icon: React.ReactNode;tone: 'blue' | 'red' | 'amber';time: string;title: string;message: string;}) {
  const toneClass = tone === 'blue' ? 'text-blue-600' : tone === 'red' ? 'text-red-600' : 'text-amber-700';
  return (
    <View className="gap-2 rounded-xl border border-slate-200 bg-white dark:bg-slate-900 p-3.5">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-1.5">
          {icon}
          <Text className={`text-xs font-semibold ${toneClass}`}>Carrinho</Text>
        </View>
        <Text className="text-[11px] text-slate-400">{time}</Text>
      </View>
      <Text className="text-sm font-semibold leading-5 text-slate-900 dark:text-slate-100">{title}</Text>
      <Text className="text-sm leading-5 text-slate-500 dark:text-slate-400">{message}</Text>
    </View>
  );
}

export default function NotificationsScreen() {
  const router = useRouter();
  const {
    preferences,
    permission,
    permissionLoading,
    setPreference,
    refreshPermission,
    requestPermission,
  } = useNotificationStore();

  useEffect(() => {
    void refreshPermission();
  }, [refreshPermission]);

  const changePreference = (key: keyof NotificationPreferences, value: boolean) => {
    setPreference(key, value);
  };

  const enableNotifications = async () => {
    try {
      await requestPermission();
      const current = useNotificationStore.getState().permission;
      if (current === 'granted') {
        Alert.alert('Notificações activadas', 'O Android autorizou a apresentação de notificações do Carrinho.');
      } else {
        Alert.alert(
          'Permissão não concedida',
          'Pode activar as notificações nas definições do Android, na secção de permissões da aplicação.',
        );
      }
    } catch {
      Alert.alert('Não foi possível activar', 'Tente novamente ou verifique as permissões da aplicação nas definições do Android.');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950" edges={['top']}>
      <View className="flex-row items-center border-b border-slate-200 bg-white dark:bg-slate-900 px-4 py-3">
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Voltar ao perfil"
          className="-ml-2 mr-2 h-11 w-11 items-center justify-center rounded-full active:bg-slate-100 dark:bg-slate-800"
        >
          <ArrowLeftIcon size={23} color="#0F172A" />
        </Pressable>
        <Text className="text-lg font-semibold text-slate-900 dark:text-slate-100">Notificações</Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 32, gap: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
          <View className="flex-row items-start gap-3">
            <View className="h-10 w-10 items-center justify-center rounded-full bg-blue-600">
              <BellRingingIcon size={21} color="#FFFFFF" weight="fill" />
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-blue-900">
                {permission === 'granted' ? 'Notificações autorizadas' : 'Activar lembretes no Android'}
              </Text>
              <Text className="mt-1 text-sm leading-5 text-blue-900">
                {permission === 'granted'
                  ? 'O sistema permite que o Carrinho apresente notificações neste dispositivo.'
                  : 'Receba lembretes dos seus turnos e avisos urgentes de alteração ou cancelamento.'}
              </Text>
            </View>
          </View>
          {permission !== 'granted' ? (
            <Pressable
              onPress={enableNotifications}
              disabled={permissionLoading}
              className={`min-h-11 flex-row items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 ${permissionLoading ? 'opacity-70' : 'active:bg-blue-800'}`}
            >
              {permissionLoading ? <ActivityIndicator color="#FFFFFF" /> : null}
              <Text className="text-sm font-semibold text-white">
                {permissionLoading ? 'A solicitar permissão...' : 'Permitir notificações'}
              </Text>
            </Pressable>
          ) : (
            <View className="min-h-11 flex-row items-center justify-center gap-2 rounded-lg bg-white dark:bg-slate-900">
              <CalendarCheckIcon size={18} color="#16A34A" />
              <Text className="text-sm font-semibold text-green-700">Permissão concedida</Text>
            </View>
          )}
        </View>

        <View className="gap-2">
          <Text className="text-base font-semibold text-slate-900 dark:text-slate-100">Preferências</Text>
          <View className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:bg-slate-900">
            <PreferenceRow
              title="Lembrete de turno próximo"
              description="2 horas antes do início do turno"
              value={preferences.shiftReminder}
              onChange={(value) => changePreference('shiftReminder', value)}
            />
            <View className="h-px bg-slate-200" />
            <PreferenceRow
              title="Alterações e cancelamentos"
              description="Avisos imediatos sobre os seus turnos"
              value={preferences.shiftChanges}
              onChange={(value) => changePreference('shiftChanges', value)}
            />
            <View className="h-px bg-slate-200" />
            <PreferenceRow
              title="Avisos importantes da congregação"
              description="Publicações fixadas ou urgentes"
              value={preferences.congregationNotices}
              onChange={(value) => changePreference('congregationNotices', value)}
            />
          </View>
          <Text className="text-xs leading-4 text-slate-500 dark:text-slate-400">
            As suas preferências ficam guardadas neste dispositivo. A sincronização com a conta será disponibilizada quando o backend estiver ligado.
          </Text>
        </View>

        <View className="gap-3">
          <Text className="text-base font-semibold text-slate-900 dark:text-slate-100">Exemplos de notificações Android</Text>
          <PreviewCard
            icon={<ShoppingCartIcon size={15} color="#2563EB" />}
            tone="blue"
            time="Agora"
            title="Lembrete: o seu turno começa às 08:00"
            message="Praça da Independência com Ana Paula. Recolha no Salão às 07:45."
          />
          <PreviewCard
            icon={<WarningCircleIcon size={15} color="#DC2626" />}
            tone="red"
            time="Há 15 min"
            title="Turno cancelado: Largo 1.º de Maio"
            message="O turno de hoje (16:00 – 18:00) foi cancelado pelo coordenador devido a evento público."
          />
          <PreviewCard
            icon={<MegaphoneIcon size={15} color="#B45309" />}
            tone="amber"
            time="Ontem"
            title="Aviso importante: Obras no Kinaxixi"
            message="Posicionar o carrinho na entrada norte do jardim durante esta semana."
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
