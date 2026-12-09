import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { AuthLayout } from '../../features/auth/components/AuthLayout';
import { authService } from '../../services/auth/authService';
import { invitationsService } from '../../services/invitations/invitationsService';
import { profilesService } from '../../services/profile/profilesService';
import { profileQueryKey } from '../../features/auth/AuthProvider';

export default function ConfirmEmailScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { code } = useLocalSearchParams<{ code?: string }>();
  const [message, setMessage] = useState('A confirmar o endereço de e-mail...');

  useEffect(() => {
    let active = true;
    const complete = async () => {
      try {
        if (!code) throw new Error('O link de confirmação não contém um código válido.');
        const session = await authService.completeEmailConfirmation(code);
        const metadata = session.user.user_metadata ?? {};
        const token = typeof metadata.invitation_token === 'string' ? metadata.invitation_token : '';
        const fullName = typeof metadata.full_name === 'string' ? metadata.full_name : '';
        const phone = typeof metadata.phone === 'string' ? metadata.phone : undefined;
        if (!token || !fullName) throw new Error('Não foi possível recuperar os dados do convite. Contacte o coordenador.');
        await invitationsService.accept(token, fullName, phone);
        await queryClient.invalidateQueries({ queryKey: profileQueryKey(session.user.id) });
        await queryClient.fetchQuery({
          queryKey: profileQueryKey(session.user.id),
          queryFn: () => profilesService.getMyProfile(),
          staleTime: 0,
        });
        if (active) router.replace('/(tabs)');
      } catch (error) {
        if (!active) return;
        setMessage(error instanceof Error ? error.message : 'Não foi possível concluir o registo.');
        Alert.alert('Confirmação não concluída', error instanceof Error ? error.message : 'Tente iniciar sessão novamente ou peça apoio ao coordenador.');
      }
    };
    void complete();
    return () => { active = false; };
  }, [code, queryClient, router]);

  return (
    <AuthLayout>
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#2563EB" />
        <Text className="mt-4 text-center text-sm leading-6 text-slate-600 dark:text-slate-300">{message}</Text>
      </View>
    </AuthLayout>
  );
}
