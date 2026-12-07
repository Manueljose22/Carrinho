import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { EyeIcon, EyeSlashIcon } from 'phosphor-react-native';
import { useRouter } from 'expo-router';
import { AuthLayout, FieldLabel, PrimaryButton, inputClassName } from '../../features/auth/components/AuthLayout';

export default function SignInScreen() {
  const router = useRouter();
  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const submit = () => {
    if (!identity.trim() || !password) {
      Alert.alert('Dados em falta', 'Introduza o telefone ou e-mail e a palavra-passe.');
      return;
    }
    Alert.alert('Ligação pendente', 'O início de sessão será activado quando a API de autenticação estiver ligada.');
  };

  return (
    <AuthLayout backTo="/">
      <View className="gap-2">
        <Text className="text-2xl font-bold text-slate-900">Iniciar sessão</Text>
        <Text className="text-sm leading-5 text-slate-500">
          Introduza o seu número de telefone ou e-mail registado na congregação.
        </Text>
      </View>

      <View className="mt-7 gap-5">
        <FieldLabel label="Telefone ou e-mail">
          <TextInput
            value={identity}
            onChangeText={setIdentity}
            placeholder="+244 923 456 789"
            placeholderTextColor="#94A3B8"
            autoCapitalize="none"
            keyboardType="email-address"
            autoCorrect={false}
            className={inputClassName}
          />
        </FieldLabel>

        <FieldLabel label="Palavra-passe">
          <View className="flex-row items-center rounded-lg border border-slate-300 bg-slate-50 pr-2">
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor="#94A3B8"
              secureTextEntry={!showPassword}
              className="min-h-12 flex-1 px-4 text-sm text-slate-900"
            />
            <Pressable
              onPress={() => setShowPassword(value => !value)}
              accessibilityRole="button"
              accessibilityLabel={showPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
              className="h-10 w-10 items-center justify-center"
            >
              {showPassword ? <EyeSlashIcon size={20} color="#64748B" /> : <EyeIcon size={20} color="#64748B" />}
            </Pressable>
          </View>
        </FieldLabel>

        <Pressable onPress={() => Alert.alert('Recuperação de acesso', 'A recuperação da palavra-passe será disponibilizada com a API de autenticação.')} className="self-end py-1">
          <Text className="text-xs font-semibold text-blue-600">Esqueceu a palavra-passe?</Text>
        </Pressable>

        <PrimaryButton label="Entrar" onPress={submit} />
      </View>

      <View className="mt-8 border-t border-slate-200 pt-5">
        <Text className="text-center text-sm text-slate-500">
          Ainda não tem acesso?{' '}
          <Text onPress={() => router.push('/auth/codigo-convite')} className="font-semibold text-blue-600">
            Usar código de convite
          </Text>
        </Text>
      </View>
    </AuthLayout>
  );
}
