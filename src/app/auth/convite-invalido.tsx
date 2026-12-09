import { useRouter } from 'expo-router';
import { LinkBreakIcon, QuestionIcon } from 'phosphor-react-native';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthLayout, PrimaryButton } from '../../features/auth/components/AuthLayout';

export default function InvalidInviteScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-slate-900" edges={['top']}>
      <AuthLayout>
        <View className="flex-1 items-center justify-center">
          <View className="mb-5 h-16 w-16 items-center justify-center rounded-full bg-red-50">
            <LinkBreakIcon size={31} color="#991B1B" />
          </View>
          <Text className="text-center text-xl font-bold text-slate-900 dark:text-slate-100">Convite expirado ou inválido</Text>
          <Text className="mt-3 text-center text-sm leading-6 text-slate-500 dark:text-slate-400">
            Este código de convite já não é válido ou foi utilizado anteriormente. Por motivos de segurança, o acesso à aplicação requer um convite activo da sua congregação.
          </Text>

          <View className="mt-7 w-full flex-row items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 dark:bg-slate-950 p-4">
            <QuestionIcon size={21} color="#2563EB" />
            <Text className="flex-1 text-sm leading-5 text-slate-600 dark:text-slate-300">
              Peça ao coordenador do carrinho da sua congregação que gere um novo código de convite com validade de 7 dias.
            </Text>
          </View>
        </View>

        <View className="mt-8 gap-3">
          <PrimaryButton label="Tentar outro código" onPress={() => router.replace('/auth/codigo-convite')} />
          <View className="overflow-hidden rounded-lg border border-slate-300 dark:border-slate-700">
            <Text onPress={() => router.replace('/auth/signIn')} className="py-3.5 text-center text-sm font-semibold text-slate-700 dark:text-slate-300">
              Voltar ao início
            </Text>
          </View>
        </View>
      </AuthLayout>
    </SafeAreaView>
  );
}
