import { useState } from 'react';
import { Alert, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AuthLayout, FieldLabel, PrimaryButton, inputClassName } from '../../features/auth/components/AuthLayout';
import { authService } from '../../features/auth/auth-service';
import { authService as supabaseAuthService } from '../../services/auth/authService';

export default function ConfigureAccountScreen() {
  const router = useRouter();
  const { token, congregation } = useLocalSearchParams<{ token: string; congregation?: string }>();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!token) {
      Alert.alert('Convite em falta', 'Volte atrás e valide novamente o código do convite.');
      return;
    }
    if (!authService.isValidRegistration(name, phone, email, password)) {
      Alert.alert('Verifique os dados', 'Preencha o nome, telefone, um e-mail válido e uma palavra-passe com pelo menos 8 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Palavras-passe diferentes', 'Confirme a mesma palavra-passe nos dois campos.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await supabaseAuthService.signUp({
        email, password, fullName: name, phone, invitationToken: token,
      });
      if (result.session) {
        Alert.alert('Conta criada', 'A conta foi criada. Confirme o endereço de e-mail para concluir a activação.');
      }
      router.replace({ pathname: '/auth/email-enviado', params: { email } });
    } catch (error) {
      Alert.alert('Não foi possível criar a conta', error instanceof Error ? error.message : 'Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout backTo="/auth/codigo-convite" step="Passo 2 de 2">
      <View className="gap-2">
        <Text className="text-2xl font-bold text-slate-900 dark:text-slate-100">Criar conta</Text>
        <Text className="text-sm leading-5 text-slate-500 dark:text-slate-400">Use o seu e-mail para criar a conta. Enviaremos uma mensagem para confirmar o endereço.</Text>
      </View>
      <View className="mt-6 gap-4">
        <FieldLabel label="Nome completo">
          <TextInput value={name} onChangeText={setName} autoCapitalize="words" className={inputClassName} placeholder="O seu nome completo" />
        </FieldLabel>
        <FieldLabel label="Número de telefone (perfil)">
          <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" className={inputClassName} placeholder="+244 9XX XXX XXX" />
        </FieldLabel>
        <FieldLabel label="E-mail">
          <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoCorrect={false} className={inputClassName} placeholder="nome@exemplo.com" />
        </FieldLabel>
        <FieldLabel label="Congregação">
          <View className="min-h-12 justify-center rounded-lg border border-slate-200 bg-slate-100 dark:bg-slate-800 px-4">
            <Text className="text-sm text-slate-600 dark:text-slate-300">{congregation || 'Congregação do convite'}</Text>
          </View>
        </FieldLabel>
        <FieldLabel label="Criar palavra-passe">
          <TextInput value={password} onChangeText={setPassword} placeholder="Mínimo de 8 caracteres" placeholderTextColor="#94A3B8" secureTextEntry className={inputClassName} />
        </FieldLabel>
        <FieldLabel label="Confirmar palavra-passe">
          <TextInput value={confirmPassword} onChangeText={setConfirmPassword} placeholder="Repita a palavra-passe" placeholderTextColor="#94A3B8" secureTextEntry className={inputClassName} />
        </FieldLabel>
        <View className="pt-2">
          <PrimaryButton label={submitting ? 'A criar conta...' : 'Criar conta e enviar confirmação'} disabled={submitting} onPress={submit} />
        </View>
      </View>
    </AuthLayout>
  );
}
