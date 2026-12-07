import type { ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeftIcon, LockKeyIcon, ShoppingCartIcon } from 'phosphor-react-native';

export function AuthLayout({
  children,
  backTo,
  step,
  scroll = true,
}: {
  children: ReactNode;
  backTo?: string;
  step?: string;
  scroll?: boolean;
}) {
  const router = useRouter();
  const content = (
    <View className="flex-1 px-5 pb-8 pt-4">
      {backTo ? (
        <View className="mb-5 flex-row items-center justify-between">
          <Pressable
            onPress={() => router.replace(backTo as never)}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            className="-ml-2 h-11 w-11 items-center justify-center rounded-full active:bg-slate-100"
          >
            <ArrowLeftIcon size={23} color="#0F172A" />
          </Pressable>
          {step ? <Text className="text-xs font-semibold text-slate-500">{step}</Text> : <View />}
        </View>
      ) : (
        <View className="h-8" />
      )}
      {children}
    </View>
  );

  return (
    <View className="flex-1 bg-white">
      {scroll ? (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {content}
        </ScrollView>
      ) : content}
    </View>
  );
}

export function AuthBrand() {
  return (
    <View className="mb-7 h-16 w-16 items-center justify-center rounded-2xl bg-blue-600">
      <ShoppingCartIcon size={34} color="#FFFFFF" weight="fill" />
    </View>
  );
}

export function InviteOnlyLabel() {
  return (
    <View className="mb-3 self-start flex-row items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5">
      <LockKeyIcon size={13} color="#1E40AF" />
      <Text className="text-[11px] font-semibold text-blue-900">Acesso exclusivo por convite</Text>
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`min-h-12 w-full items-center justify-center rounded-lg bg-blue-600 px-5 ${disabled ? 'opacity-50' : 'active:bg-blue-800'}`}
    >
      <Text className="text-sm font-semibold text-white">{label}</Text>
    </Pressable>
  );
}

export function FieldLabel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="gap-1.5">
      <Text className="text-xs font-semibold text-slate-800">{label}</Text>
      {children}
    </View>
  );
}

export const inputClassName = 'min-h-12 w-full rounded-lg border border-slate-300 bg-slate-50 px-4 text-sm text-slate-900';
