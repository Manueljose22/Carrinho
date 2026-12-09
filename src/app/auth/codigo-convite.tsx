import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, TextInput, View } from 'react-native';
import { CheckCircleIcon } from 'phosphor-react-native';
import { useRouter } from 'expo-router';
import { AuthLayout, FieldLabel, PrimaryButton, inputClassName } from '../../features/auth/components/AuthLayout';
import { authService, type InviteValidation } from '../../features/auth/auth-service';

export default function InviteCodeScreen() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [validation, setValidation] = useState<InviteValidation>({ valid: false });
  const [checking, setChecking] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setValidation({ valid: false });
    setChecked(false);
    if (code.trim().length < 20) return;
    let active = true;
    setChecking(true);
    const timer = setTimeout(() => {
      void authService.validateInvite(code).then((result) => {
        if (active) {
          setValidation(result);
          setChecked(true);
        }
      }).finally(() => {
        if (active) setChecking(false);
      });
    }, 350);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [code]);

  return (
    <AuthLayout backTo="/" step="Passo 1 de 2">
      <View className="gap-2">
        <Text className="text-2xl font-bold text-slate-900 dark:text-slate-100">Código de convite</Text>
        <Text className="text-sm leading-5 text-slate-500 dark:text-slate-400">Introduza o código individual fornecido pelo coordenador da sua congregação.</Text>
      </View>
      <View className="mt-7 gap-4">
        <FieldLabel label="Código de acesso">
          <TextInput value={code} onChangeText={setCode} autoCapitalize="none" autoCorrect={false}
            placeholder="Cole aqui o código recebido" placeholderTextColor="#94A3B8"
            className={inputClassName + ' font-mono'} />
        </FieldLabel>
        {checking ? (
          <View className="flex-row items-center gap-2 rounded-xl bg-slate-50 dark:bg-slate-950 p-4">
            <ActivityIndicator color="#2563EB" />
            <Text className="text-sm text-slate-600 dark:text-slate-300">A validar convite...</Text>
          </View>
        ) : validation.valid ? (
          <View className="flex-row items-start gap-3 rounded-xl border border-green-300 bg-green-50 p-4">
            <CheckCircleIcon size={23} color="#166534" weight="fill" />
            <View className="flex-1">
              <Text className="text-sm font-semibold text-green-800">Convite válido</Text>
              <Text className="mt-1 text-sm leading-5 text-green-800">{validation.congregation}{validation.invitedBy ? ` · Emitido por ${validation.invitedBy}` : ''}</Text>
            </View>
          </View>
        ) : checked ? (
          <View className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <Text className="text-sm leading-5 text-amber-900">Este código é inválido, expirou ou já foi utilizado. Peça um novo convite ao coordenador.</Text>
          </View>
        ) : (
          <Text className="text-xs leading-5 text-slate-500 dark:text-slate-400">O código será validado assim que for introduzido por completo.</Text>
        )}
      </View>
      <View className="mt-auto gap-3 pt-8">
        <PrimaryButton label="Continuar para configuração" disabled={!validation.valid || checking}
          onPress={() => router.push({ pathname: '/auth/configurar-conta', params: { token: code.trim(), congregation: validation.congregation ?? '' } })} />
      </View>
    </AuthLayout>
  );
}
