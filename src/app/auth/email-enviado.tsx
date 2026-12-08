import { Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { EnvelopeSimpleIcon } from 'phosphor-react-native';
import { AuthLayout, PrimaryButton } from '../../features/auth/components/AuthLayout';

export default function EmailSentScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email?: string }>();
  return (
    <AuthLayout>
      <View className="flex-1 items-center justify-center">
        <View className="mb-5 h-16 w-16 items-center justify-center rounded-full bg-blue-50">
          <EnvelopeSimpleIcon size={32} color="#2563EB" />
        </View>
        <Text className="text-center text-2xl font-bold text-slate-900">Confirme o seu e-mail</Text>
        <Text className="mt-3 text-center text-sm leading-6 text-slate-600">
          Enviámos uma mensagem para {email || 'o endereço indicado'}. Abra-a e toque no link de confirmação para activar a sua conta e concluir o registo.
        </Text>
        <Text className="mt-4 text-center text-xs leading-5 text-slate-500">
          Se não encontrar a mensagem, verifique também a pasta de spam ou correio não solicitado.
        </Text>
      </View>
      <PrimaryButton label="Voltar ao início de sessão" onPress={() => router.replace('/auth/signIn')} />
    </AuthLayout>
  );
}
