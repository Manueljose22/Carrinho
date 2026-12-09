import { useRouter } from 'expo-router';
import { CalendarBlankIcon, MapPinIcon, UsersThreeIcon } from 'phosphor-react-native';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthBrand, AuthLayout, InviteOnlyLabel, PrimaryButton } from '../features/auth/components/AuthLayout';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-slate-900" edges={['top']}>
      <AuthLayout>
        <View className="flex-1 justify-center">
          <AuthBrand />
          <InviteOnlyLabel />
          <Text className="text-[30px] font-bold tracking-tight text-slate-900 dark:text-slate-100">Carrinho</Text>
          <Text className="mt-2 text-base leading-6 text-slate-500 dark:text-slate-400">
            Organize os seus turnos de testemunho público, encontre parceiros de serviço e acompanhe os avisos da sua congregação.
          </Text>

          <View className="mt-8 gap-4 rounded-xl border border-slate-200 bg-slate-50 dark:bg-slate-950 p-4">
            <View className="flex-row items-center gap-3">
              <CalendarBlankIcon size={21} color="#2563EB" />
              <Text className="flex-1 text-sm text-slate-800 dark:text-slate-200">Inscreva-se nos turnos da semana em segundos</Text>
            </View>
            <View className="flex-row items-center gap-3">
              <UsersThreeIcon size={21} color="#2563EB" />
              <Text className="flex-1 text-sm text-slate-800 dark:text-slate-200">Veja quem já está inscrito e junte-se como parceiro</Text>
            </View>
            <View className="flex-row items-center gap-3">
              <MapPinIcon size={21} color="#2563EB" />
              <Text className="flex-1 text-sm text-slate-800 dark:text-slate-200">Consulte pontos de serviço e locais de recolha</Text>
            </View>
          </View>
        </View>

        <View className="mt-8 gap-3">
          <PrimaryButton label="Tenho um código de convite" onPress={() => router.push('/auth/codigo-convite')} />
          <View className="overflow-hidden rounded-lg border border-slate-300 dark:border-slate-700">
            <Text
              onPress={() => router.push('/auth/signIn')}
              className="py-3.5 text-center text-sm font-semibold text-blue-600"
            >
              Já tenho conta · Iniciar sessão
            </Text>
          </View>
        </View>
      </AuthLayout>
    </SafeAreaView>
  );
}
