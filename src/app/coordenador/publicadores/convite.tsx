import { useState } from 'react';
import { Alert, Pressable, ScrollView, Share, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeftIcon, CopyIcon, UserPlusIcon, XCircleIcon } from 'phosphor-react-native';
import type { PublisherInvite } from '../../../features/coordenador/convites/convites-types';
import { useCreateInvitationMutation, useInvitationsQuery, useRevokeInvitationMutation } from '../../../features/coordenador/convites/hooks/convites-hooks';

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('pt-AO', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function PublisherInvitesScreen() {
  const router = useRouter();
  const { data: invites = [], isLoading, isError, refetch } = useInvitationsQuery();
  const createMutation = useCreateInvitationMutation();
  const revokeMutation = useRevokeInvitationMutation();
  const [createdInvite, setCreatedInvite] = useState<(PublisherInvite & { token: string }) | null>(null);

  const generate = async () => {
    try {
      const invite = await createMutation.mutateAsync();
      setCreatedInvite(invite);
      Alert.alert('Convite gerado', 'Partilhe o código com o publicador. Por segurança, o código completo só é apresentado nesta ocasião.');
    } catch (error) {
      Alert.alert('Não foi possível gerar o convite', error instanceof Error ? error.message : 'Tente novamente.');
    }
  };

  const shareCode = async (invite: PublisherInvite & { code?: string }) => {
    if (!invite.code) return;
    await Share.share({ message: `Convite para o Carrinho\nCódigo: ${invite.code}\nVálido até: ${formatDate(invite.expiresAt)}` });
  };

  const cancelInvite = async (invite: PublisherInvite) => {
    try {
      await revokeMutation.mutateAsync(invite.id);
      Alert.alert('Convite cancelado', 'O código foi eliminado e já não pode ser utilizado.');
    } catch (error) {
      Alert.alert('Não foi possível cancelar o convite', error instanceof Error ? error.message : 'Tente novamente.');
    }
  };

  const confirmCancel = (invite: PublisherInvite) => Alert.alert('Cancelar convite', 'Este código deixará de ser válido e será eliminado imediatamente.', [
    { text: 'Voltar', style: 'cancel' },
    { text: 'Cancelar convite', style: 'destructive', onPress: () => { void cancelInvite(invite); } },
  ]);

  const pendingInvites = invites.filter((invite) => invite.status === 'pending');

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <View className="flex-row items-center border-b border-slate-200 bg-white px-4 py-3">
        <Pressable onPress={() => router.back()} className="mr-2 h-10 w-10 items-center justify-center rounded-full"><ArrowLeftIcon size={22} color="#0F172A" /></Pressable>
        <View className="flex-1">
          <Text className="text-xl font-bold text-slate-900">Convidar publicador</Text>
          <Text className="mt-0.5 text-xs text-slate-500">Convites individuais da congregação</Text>
        </View>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 36 }} keyboardShouldPersistTaps="handled">
        <View className="rounded-xl border border-blue-100 bg-blue-50 p-4">
          <Text className="text-sm font-bold text-blue-900">Como funciona</Text>
          <Text className="mt-1 text-sm leading-5 text-blue-800">Gere um código individual e envie-o ao publicador. Ele deverá introduzir o código e confirmar o e-mail para activar a conta.</Text>
        </View>
        <Pressable onPress={generate} disabled={createMutation.isPending}
          className="mt-5 min-h-12 flex-row items-center justify-center gap-2 rounded-xl bg-blue-600 px-4">
          <UserPlusIcon size={19} color="#FFFFFF" />
          <Text className="text-sm font-bold text-white">{createMutation.isPending ? 'A gerar...' : 'Gerar código de convite'}</Text>
        </Pressable>
        {createdInvite ? (
          <View className="mt-4 rounded-xl border border-emerald-200 bg-white p-4">
            <Text className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Código gerado — guardar e partilhar agora</Text>
            <Text selectable className="mt-2 text-sm font-bold text-slate-900">{createdInvite.token}</Text>
            <Text className="mt-2 text-xs text-slate-500">Expira em {formatDate(createdInvite.expiresAt)}</Text>
            <Pressable onPress={() => shareCode(createdInvite)} className="mt-3 min-h-10 flex-row items-center justify-center gap-2 rounded-lg bg-blue-50 px-3">
              <CopyIcon size={17} color="#2563EB" /><Text className="text-sm font-semibold text-blue-700">Partilhar código</Text>
            </Pressable>
          </View>
        ) : null}
        <View className="mb-3 mt-7 flex-row items-center justify-between">
          <Text className="text-base font-bold text-slate-900">Convites</Text>
          <Text className="text-xs text-slate-500">{pendingInvites.length} pendentes</Text>
        </View>
        {isLoading ? <Text className="py-8 text-center text-sm text-slate-500">A carregar convites...</Text> : null}
        {isError ? <Pressable onPress={() => refetch()} className="py-8"><Text className="text-center text-sm font-semibold text-red-700">Não foi possível carregar. Toque para tentar novamente.</Text></Pressable> : null}
        {!isLoading && !isError && invites.map((invite) => (
          <View key={invite.id} className="mb-2 rounded-xl border border-slate-200 bg-white p-4">
            <View className="flex-row items-center justify-between">
              <Text className="flex-1 text-sm font-semibold text-slate-900">{invite.name}</Text>
              <Text className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${invite.status === 'pending' ? 'bg-amber-50 text-amber-800' : invite.status === 'accepted' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                {invite.status === 'pending' ? 'Pendente' : invite.status === 'accepted' ? 'Aceite' : invite.status === 'expired' ? 'Expirado' : 'Cancelado'}
              </Text>
            </View>
            <Text className="mt-2 text-xs text-slate-500">Publicador · Expira em {formatDate(invite.expiresAt)}</Text>
            {invite.status === 'pending' ? (
              <Pressable onPress={() => confirmCancel(invite)} className="mt-3 min-h-10 flex-row items-center justify-center gap-1.5 rounded-lg border border-red-100 px-3">
                <XCircleIcon size={16} color="#B91C1C" /><Text className="text-xs font-semibold text-red-700">Cancelar convite</Text>
              </Pressable>
            ) : null}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
