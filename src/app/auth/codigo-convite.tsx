import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { CheckCircleIcon } from 'phosphor-react-native';
import { useRouter } from 'expo-router';
import { AuthLayout, FieldLabel, PrimaryButton, inputClassName } from '../../features/auth/components/AuthLayout';
import { authService } from '../../features/auth/auth-service';

export default function InviteCodeScreen() {
  const router = useRouter();
  const [code, setCode] = useState('MAIANGA-4829');
  const validation = authService.validateInvite(code);

  return (
    <AuthLayout backTo="/" step="Passo 1 de 2">
      <View className="gap-2">
        <Text className="text-2xl font-bold text-slate-900">Código de convite</Text>
        <Text className="text-sm leading-5 text-slate-500">
          Introduza o código fornecido pelo coordenador do carrinho da sua congregação.
        </Text>
      </View>

      <View className="mt-7 gap-4">
        <FieldLabel label="Código de acesso">
          <TextInput
            value={code}
            onChangeText={setCode}
            autoCapitalize="characters"
            autoCorrect={false}
            placeholder="Ex.: MAIANGA-4829"
            placeholderTextColor="#94A3B8"
            className={inputClassName + ' font-mono tracking-widest'}
          />
        </FieldLabel>

        {validation.valid ? (
          <View className="flex-row items-start gap-3 rounded-xl border border-green-300 bg-green-50 p-4">
            <CheckCircleIcon size={23} color="#166534" weight="fill" />
            <View className="flex-1">
              <Text className="text-sm font-semibold text-green-800">Convite válido (modo demonstração)</Text>
              <Text className="mt-1 text-sm leading-5 text-green-800">
                {validation.congregation} · Convidado por {validation.invitedBy}
              </Text>
            </View>
          </View>
        ) : (
          <View className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <Text className="text-sm leading-5 text-amber-900">
              Não foi possível validar este código nesta versão. Confirme-o com o coordenador.
            </Text>
          </View>
        )}
      </View>

      <View className="mt-auto gap-3 pt-8">
        <PrimaryButton
          label="Continuar para configuração"
          disabled={!validation.valid}
          onPress={() => router.push('/auth/configurar-conta')}
        />
        <Text onPress={() => router.push('/auth/convite-invalido')} className="py-2 text-center text-xs font-semibold text-slate-500">
          Ver estado de convite expirado
        </Text>
      </View>
    </AuthLayout>
  );
}
