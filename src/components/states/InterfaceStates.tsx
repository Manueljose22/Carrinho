import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import {
  CalendarCheckIcon,
  WifiSlashIcon,
  WarningCircleIcon,
} from 'phosphor-react-native';

export function OfflineState({ onRetry }: { onRetry: () => void }) {
  return (
    <View className="items-center gap-3 rounded-xl border border-slate-200 bg-white p-5">
      <View className="h-12 w-12 items-center justify-center rounded-full bg-red-100">
        <WifiSlashIcon size={25} color="#991B1B" />
      </View>
      <View className="items-center">
        <Text className="text-base font-semibold text-slate-900">Sem ligação à internet</Text>
        <Text className="mt-1 text-center text-sm leading-5 text-slate-500">
          Verifique os seus dados móveis ou Wi-Fi e tente novamente.
        </Text>
      </View>
      <Pressable onPress={onRetry} className="min-h-11 items-center justify-center rounded-lg bg-blue-600 px-5">
        <Text className="text-sm font-semibold text-white">Tentar novamente</Text>
      </Pressable>
    </View>
  );
}

export function ShiftSkeleton() {
  return (
    <View accessibilityLabel="A carregar turno" className="gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <View className="flex-row items-center justify-between">
        <View className="h-5 w-28 rounded bg-slate-100" />
        <View className="h-6 w-24 rounded-full bg-slate-100" />
      </View>
      <View className="h-4 w-48 rounded bg-slate-100" />
      <View className="h-4 w-36 rounded bg-slate-100" />
      <View className="h-11 w-full rounded-md bg-slate-100" />
    </View>
  );
}

export function EmptyState({
  title,
  description,
  icon,
  action,
}: {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: { label: string; onPress: () => void };
}) {
  return (
    <View className="items-center gap-3 rounded-xl border border-slate-200 bg-white px-6 py-8">
      <View className="h-12 w-12 items-center justify-center rounded-full bg-blue-50">
        {icon ?? <CalendarCheckIcon size={27} color="#2563EB" />}
      </View>
      <View className="items-center">
        <Text className="text-center text-base font-semibold text-slate-900">{title}</Text>
        <Text className="mt-1 text-center text-sm leading-5 text-slate-500">{description}</Text>
      </View>
      {action ? (
        <Pressable onPress={action.onPress} className="min-h-11 items-center justify-center rounded-lg bg-blue-600 px-5">
          <Text className="text-sm font-semibold text-white">{action.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function EmptyShiftsState({
  title = 'Sem turnos disponíveis neste dia',
  description = 'Todos os turnos deste dia já estão completos ou não há serviço agendado.',
  action,
}: {
  title?: string;
  description?: string;
  action?: { label: string; onPress: () => void };
}) {
  return (
    <EmptyState
      title={title}
      description={description}
      action={action}
      icon={<CalendarCheckIcon size={27} color="#2563EB" />}
    />
  );
}

export function InlineError({ title, message, icon }: { title: string; message: string; icon?: ReactNode }) {
  return (
    <View className="flex-row items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
      {icon ?? <WarningCircleIcon size={22} color="#991B1B" />}
      <View className="flex-1">
        <Text className="text-sm font-semibold text-red-900">{title}</Text>
        <Text className="mt-1 text-sm leading-5 text-red-800">{message}</Text>
      </View>
    </View>
  );
}
