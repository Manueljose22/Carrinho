import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Share, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeftIcon, CopyIcon, UserPlusIcon, XCircleIcon } from 'phosphor-react-native';
import type { PublisherRole } from '../../../features/coordenador/publicadores/publicadores-types';
import { useInviteStore } from '../../../features/coordenador/convites/convites-store';
import type { PublisherInvite } from '../../../features/coordenador/convites/convites-types';

const fieldClass = 'rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900';

function getInviteStatus(invite: PublisherInvite) {
  if (invite.status === 'pending' && new Date(invite.expiresAt).getTime() <= Date.now()) return 'expired';
  return invite.status;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('pt-AO', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function PublisherInvitesScreen() {
  const router = useRouter();
  const invites = useInviteStore((state) => state.invites);
  const createInvite = useInviteStore((state) => state.createInvite);
  const cancelInvite = useInviteStore((state) => state.cancelInvite);
  const [name, setName] = useState('');
  const [role, setRole] = useState<PublisherRole>('Publicador');
  const [createdInvite, setCreatedInvite] = useState<PublisherInvite | null>(null);

  const pendingInvites = useMemo(() => invites.filter((invite) => getInviteStatus(invite) === 'pending'), [invites]);

  const generate = async () => {
    if (!name.trim()) {
      Alert.alert('Nome obrigatório', 'Indique o nome da pessoa que vai receber o convite.');
      return;
    }
    const invite = await createInvite(name, role);
    setCreatedInvite(invite);
    setName('');
    Alert.alert('Convite gerado', `Código: ${invite.code}\nVálido até ${formatDate(invite.expiresAt)}.`);
  };

  const shareCode = async (invite: PublisherInvite) => {
    await Share.share({ message: `Convite para o Carrinho\nCódigo: ${invite.code}\nVálido até: ${formatDate(invite.expiresAt)}` });
  };

  const confirmCancel = (invite: PublisherInvite) => Alert.alert('Cancelar convite', `O código ${invite.code} deixará de ser válido.`, [
    { text: 'Voltar', style: 'cancel' },
    { text: 'Cancelar convite', style: 'destructive', onPress: () => cancelInvite(invite.id) },
  ]);

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <View className="flex-row items-center border-b border-slate-200 bg-white px-4 py-3">
        <Pressable onPress={() => router.back()} className="mr-2 h-10 w-10 items-center justify-center rounded-full">
          <ArrowLeftIcon size={22} color="#0F172A" />
        </Pressable>
        <View className="flex-1">
          <Text className="text-xl font-bold text-slate-900">Convidar publicador</Text>
          <Text className="mt-0.5 text-xs text-slate-500">Códigos de acesso à congregação</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 36 }} keyboardShouldPersistTaps="handled">
        <View className="rounded-xl border border-blue-100 bg-blue-50 p-4">
          <Text className="text-sm font-bold text-blue-900">Como funciona o convite</Text>
          <Text className="mt-1 text-sm leading-5 text-blue-800">Gere um código individual e partilhe-o com o novo membro. Cada código tem validade de 7 dias.</Text>
        </View>

        <Text className="mb-2 mt-5 text-sm font-semibold text-slate-700">Nome do convidado *</Text>
        <TextInput value={name} onChangeText={setName} placeholder="Nome completo" className={fieldClass} />
        <Text className="mb-2 mt-4 text-sm font-semibold text-slate-700">Função inicial</Text>
        <View className="flex-row gap-2">
          {(['Publicador', 'Coordenador'] as const).map((item) => (
            <Pressable key={item} onPress={() => setRole(item)} className={`flex-1 rounded-xl border px-3 py-3 ${role === item ? 'border-blue-600 bg-blue-50' : 'border-slate-200 bg-white'}`}>
              <Text className={`text-center text-sm font-semibold ${role === item ? 'text-blue-700' : 'text-slate-700'}`}>{item}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable onPress={generate} className="mt-5 min-h-12 flex-row items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 active:bg-blue-700">
          <UserPlusIcon size={19} color="#FFFFFF" />
          <Text className="text-sm font-bold text-white">Gerar código de convite</Text>
        </Pressable>

        {createdInvite ? (
          <View className="mt-4 rounded-xl border border-emerald-200 bg-white p-4">
            <Text className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Último código gerado</Text>
            <Text className="mt-2 text-2xl font-bold tracking-wider text-slate-900">{createdInvite.code}</Text>
            <Text className="mt-1 text-xs text-slate-500">Expira em {formatDate(createdInvite.expiresAt)}</Text>
            <Pressable onPress={() => shareCode(createdInvite)} className="mt-3 min-h-10 flex-row items-center justify-center gap-2 rounded-lg bg-blue-50 px-3">
              <CopyIcon size={17} color="#2563EB" />
              <Text className="text-sm font-semibold text-blue-700">Partilhar código</Text>
            </Pressable>
          </View>
        ) : null}

        <View className="mb-3 mt-7 flex-row items-center justify-between">
          <Text className="text-base font-bold text-slate-900">Convites pendentes</Text>
          <Text className="text-xs text-slate-500">{pendingInvites.length} activos</Text>
        </View>
        {invites.map((invite) => {
          const status = getInviteStatus(invite);
          const isPending = status === 'pending';
          return (
            <View key={invite.id} className="mb-2 rounded-xl border border-slate-200 bg-white p-4">
              <View className="flex-row items-center justify-between">
                <Text className="flex-1 text-sm font-semibold text-slate-900">{invite.name}</Text>
                <View className={`rounded-full px-2.5 py-1 ${isPending ? 'bg-amber-50' : status === 'accepted' ? 'bg-emerald-50' : 'bg-slate-100'}`}>
                  <Text className={`text-[11px] font-semibold ${isPending ? 'text-amber-800' : status === 'accepted' ? 'text-emerald-700' : 'text-slate-600'}`}>{status === 'pending' ? 'Pendente' : status === 'accepted' ? 'Aceite' : status === 'expired' ? 'Expirado' : 'Cancelado'}</Text>
                </View>
              </View>
              <Text className="mt-2 text-lg font-bold tracking-wider text-slate-800">{invite.code}</Text>
              <Text className="mt-1 text-xs text-slate-500">{invite.role} · Expira em {formatDate(invite.expiresAt)}</Text>
              {isPending ? (
                <View className="mt-3 flex-row gap-2">
                  <Pressable onPress={() => shareCode(invite)} className="min-h-10 flex-1 flex-row items-center justify-center gap-1.5 rounded-lg bg-blue-50 px-3">
                    <CopyIcon size={16} color="#2563EB" />
                    <Text className="text-xs font-semibold text-blue-700">Partilhar código</Text>
                  </Pressable>
                  <Pressable onPress={() => confirmCancel(invite)} className="min-h-10 flex-row items-center justify-center gap-1.5 rounded-lg border border-red-100 px-3">
                    <XCircleIcon size={16} color="#B91C1C" />
                    <Text className="text-xs font-semibold text-red-700">Cancelar</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
