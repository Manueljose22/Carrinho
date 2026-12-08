import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, TextInput, View } from 'react-native';
import { EyeIcon, EyeSlashIcon } from 'phosphor-react-native';
import { useRouter } from 'expo-router';
import { AuthLayout, FieldLabel, PrimaryButton, inputClassName } from '../../features/auth/components/AuthLayout';
import { useAuth } from '../../features/auth/AuthProvider';
import { useSignIn } from '../../features/auth/hooks/auth-hooks';

function getHomeRoute(role: string) {
  return role === 'coordinator' ? '/coordenador' : '/(tabs)';
}

export default function SignInScreen() {
  const router = useRouter();
  const { session, profile, isInitializing, isProfileLoading } = useAuth();
  const signIn = useSignIn();
  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!isInitializing && session && profile) {
      router.replace(getHomeRoute(profile.role) as never);
    }
  }, [isInitializing, session, profile, router]);

  const submit = async () => {
    if (!identity.trim() || !password) {
      Alert.alert('Dados em falta', 'Introduza o telefone ou e-mail e a palavra-passe.');
      return;
    }

    try {
      const result = await signIn.mutateAsync({ identity, password });

      if (!result.profile.is_active) {
        Alert.alert('Conta inactiva', 'Esta conta está desactivada. Contacte o coordenador da congregação.');
        return;
      }

      router.replace(getHomeRoute(result.profile.role) as never);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Não foi possível iniciar sessão.';
      Alert.alert('Falha no início de sessão', message);
    }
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
            placeholder="E-mail ou +244 923 456 789"
            placeholderTextColor="#94A3B8"
            autoCapitalize="none"
            keyboardType="default"
            autoCorrect={false}
            editable={!signIn.isPending}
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
              editable={!signIn.isPending}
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

        <Pressable
          onPress={() => Alert.alert('Recuperação de acesso', 'A recuperação da palavra-passe será ligada na próxima etapa da autenticação.')}
          className="self-end py-1"
        >
          <Text className="text-xs font-semibold text-blue-600">Esqueceu a palavra-passe?</Text>
        </Pressable>

        <PrimaryButton
          label={signIn.isPending || isProfileLoading ? 'A entrar...' : 'Entrar'}
          onPress={submit}
          disabled={signIn.isPending || isInitializing || isProfileLoading}
        />
        {(isInitializing || isProfileLoading) && (
          <View className="flex-row items-center justify-center gap-2">
            <ActivityIndicator size="small" color="#2563EB" />
            <Text className="text-xs text-slate-500">A verificar a sessão...</Text>
          </View>
        )}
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
