import { useState } from 'react';
import { Alert, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AuthLayout, FieldLabel, PrimaryButton, inputClassName } from '../../features/auth/components/AuthLayout';
import { authService } from '../../features/auth/auth-service';

export default function ConfigureAccountScreen() {
  const router = useRouter();
  const [name, setName] = useState('Teresa Manuel');
  const [phone, setPhone] = useState('+244 923 710 455');
  const [password, setPassword] = useState('');

  const submit = () => {
    if (!authService.isValidRegistration(name, phone, password)) {
      Alert.alert('Verifique os dados', 'Introduza o nome completo, um telefone válido e uma palavra-passe com pelo menos 8 caracteres.');
      return;
    }
    Alert.alert('Registo ainda não disponível', 'Os dados estão preenchidos. A criação da conta será activada quando a API estiver ligada.');
    router.replace('/(tabs)')
  };

  return (
    <AuthLayout backTo="/auth/codigo-convite" step="Passo 2 de 2">
      <View className="gap-2">
        <Text className="text-2xl font-bold text-slate-900">Completar perfil</Text>
        <Text className="text-sm leading-5 text-slate-500">
          Confirme os seus dados para que os seus parceiros saibam quem está inscrito no turno.
        </Text>
      </View>

      <View className="mt-6 gap-4">
        <FieldLabel label="Nome completo">
          <TextInput value={name} onChangeText={setName} autoCapitalize="words" className={inputClassName} />
        </FieldLabel>
        <FieldLabel label="Número de telefone">
          <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" className={inputClassName} />
        </FieldLabel>
        <FieldLabel label="Congregação">
          <View className="min-h-12 justify-center rounded-lg border border-slate-200 bg-slate-100 px-4">
            <Text className="text-sm text-slate-600">Congregação Maianga</Text>
          </View>
        </FieldLabel>
        <FieldLabel label="Criar palavra-passe">
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Mínimo de 8 caracteres"
            placeholderTextColor="#94A3B8"
            secureTextEntry
            className={inputClassName}
          />
        </FieldLabel>
        <View className="pt-2">
          <PrimaryButton label="Concluir registo" onPress={submit} />
        </View>
      </View>
    </AuthLayout>
  );
}
