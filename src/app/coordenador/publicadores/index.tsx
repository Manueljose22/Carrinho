import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeftIcon, MagnifyingGlassIcon, UsersThreeIcon, UserPlusIcon, PhoneIcon, CaretRightIcon } from 'phosphor-react-native';
import type { Publisher } from '../../../features/coordenador/publicadores/publicadores-types';
import { usePublishersQuery, useSetPublisherActiveMutation, useUpdatePublisherRoleMutation } from '../../../features/coordenador/publicadores/hooks/publicadores-hooks';
import { useInvitationsQuery } from '../../../features/coordenador/convites/hooks/convites-hooks';
import { useAuth } from '../../../features/auth/AuthProvider';

export default function ManagePublishersScreen() {
  const router = useRouter();
  const { profile } = useAuth();
  const { data: publishers = [], isLoading, isError, refetch } = usePublishersQuery();
  const { data: invites = [] } = useInvitationsQuery();
  const updateRoleMutation = useUpdatePublisherRoleMutation();
  const setActiveMutation = useSetPublisherActiveMutation();
  const updateRole = async (id: string, role: Publisher['role']) => {
    try {
      await updateRoleMutation.mutateAsync({ id, role });
      Alert.alert('Função actualizada', 'A função do membro foi alterada com sucesso.');
    } catch (error) {
      Alert.alert('Não foi possível alterar a função', error instanceof Error ? error.message : 'Tente novamente.');
    }
  };
  const toggleActive = async (id: string, active: boolean) => {
    try {
      await setActiveMutation.mutateAsync({ id, active });
      Alert.alert(active ? 'Acesso reactivado' : 'Acesso desactivado', active
        ? 'O membro voltou a ter acesso à aplicação.'
        : 'O acesso do membro foi desactivado com sucesso.');
    } catch (error) {
      Alert.alert('Não foi possível actualizar o acesso', error instanceof Error ? error.message : 'Tente novamente.');
    }
  };
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    if (!term) return publishers;
    return publishers.filter((publisher) =>
      publisher.name.toLocaleLowerCase().includes(term) || publisher.phone.replace(/\\s/g, '').includes(term.replace(/\\s/g, '')),
    );
  }, [publishers, search]);

  const showDetails = (publisher: Publisher) => {
    if (publisher.id === profile?.id) {
      Alert.alert(
        'A sua conta',
        'Por segurança, não pode alterar a sua própria função nem desactivar o seu próprio acesso. Estas operações devem ser feitas por outro coordenador.',
        [{ text: 'Fechar', style: 'cancel' }],
      );
      return;
    }

    const changeRole = () => Alert.alert('Alterar função', 'Seleccione a função deste membro.', [
      { text: 'Publicador', onPress: () => updateRole(publisher.id, 'Publicador') },
      { text: 'Coordenador', onPress: () => updateRole(publisher.id, 'Coordenador') },
      { text: 'Cancelar', style: 'cancel' },
    ]);
    const changeAccess = () => Alert.alert(publisher.active ? 'Desactivar acesso' : 'Reactivar acesso',
      publisher.active ? 'Este membro deixará de poder inscrever-se em novos turnos. O histórico será mantido.' : 'Este membro voltará a poder utilizar as funcionalidades disponíveis.',
      [
        { text: 'Voltar', style: 'cancel' },
        { text: publisher.active ? 'Desactivar' : 'Reactivar', style: publisher.active ? 'destructive' : 'default', onPress: () => toggleActive(publisher.id, !publisher.active) },
      ]);
    Alert.alert(publisher.name, publisher.phone, [
      { text: 'Alterar função', onPress: changeRole },
      { text: publisher.active ? 'Desactivar acesso' : 'Reactivar acesso', style: publisher.active ? 'destructive' : 'default', onPress: changeAccess },
      { text: 'Fechar', style: 'cancel' },
    ]);
  };

  const activeCount = publishers.filter((publisher) => publisher.active).length;
  const pendingCount = invites.filter((invite) => invite.status === 'pending').length;

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <View className="border-b border-slate-200 bg-white px-4 pb-3 pt-2">
        <View className="mb-3 flex-row items-center">
          <Pressable onPress={() => router.back()} className="mr-2 h-10 w-10 items-center justify-center rounded-full active:bg-slate-100"><ArrowLeftIcon size={22} color="#0F172A" /></Pressable>
          <View className="flex-1"><Text className="text-xl font-bold text-slate-900">Publicadores</Text><Text className="mt-0.5 text-xs text-slate-500">{activeCount} activos · {publishers.length - activeCount} desactivados</Text></View>
          <Pressable onPress={() => router.push('/coordenador/publicadores/convite' as never)} className="h-10 w-10 items-center justify-center rounded-xl bg-blue-600"><UserPlusIcon size={21} color="#FFFFFF" weight="bold" /></Pressable>
        </View>
        <View className="flex-row items-center rounded-xl border border-slate-200 bg-slate-50 px-3">
          <MagnifyingGlassIcon size={19} color="#94A3B8" /><TextInput value={search} onChangeText={setSearch} placeholder="Pesquisar por nome ou telefone" placeholderTextColor="#94A3B8" className="min-h-11 flex-1 px-2 text-sm text-slate-900" returnKeyType="search" />
        </View>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 36 }} showsVerticalScrollIndicator={false}>
        <View className="mb-4 flex-row gap-3">
          <View className="flex-1 rounded-xl bg-blue-50 p-3"><Text className="text-2xl font-bold text-blue-900">{activeCount}</Text><Text className="mt-1 text-xs text-blue-800">Acessos activos</Text></View>
          <View className="flex-1 rounded-xl border border-slate-200 bg-white p-3"><Text className="text-2xl font-bold text-slate-900">{pendingCount}</Text><Text className="mt-1 text-xs text-slate-500">Convites pendentes</Text></View>
        </View>
        <View className="mb-3 flex-row items-center justify-between"><Text className="text-base font-bold text-slate-900">Membros</Text><Text className="text-xs text-slate-500">{filtered.length} resultados</Text></View>
        {isLoading ? <View className="rounded-xl border border-slate-200 bg-white px-5 py-8"><Text className="text-center text-sm text-slate-500">A carregar membros...</Text></View> : null}
        {isError ? <Pressable onPress={() => refetch()} className="rounded-xl border border-red-100 bg-white px-5 py-8"><Text className="text-center text-sm font-semibold text-red-700">Não foi possível carregar. Toque para tentar novamente.</Text></Pressable> : null}
        {!isLoading && !isError ? filtered.map((publisher) => (
          <Pressable key={publisher.id} onPress={() => showDetails(publisher)} className="mb-2 flex-row items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 active:bg-blue-50">
            <View className={`h-11 w-11 items-center justify-center rounded-full ${publisher.active ? 'bg-blue-50' : 'bg-slate-100'}`}><UsersThreeIcon size={21} color={publisher.active ? '#2563EB' : '#94A3B8'} weight="duotone" /></View>
            <View className="min-w-0 flex-1"><Text className={`text-sm font-semibold ${publisher.active ? 'text-slate-900' : 'text-slate-400'}`}>{publisher.name}</Text>
              <View className="mt-1 flex-row items-center gap-1"><PhoneIcon size={13} color="#94A3B8" /><Text className="text-xs text-slate-500">{publisher.phone}</Text></View>
              <View className="mt-2 flex-row items-center gap-2"><View className={`rounded-full px-2 py-0.5 ${publisher.role === 'Coordenador' ? 'bg-blue-50' : 'bg-slate-100'}`}><Text className={`text-[11px] font-semibold ${publisher.role === 'Coordenador' ? 'text-blue-700' : 'text-slate-600'}`}>{publisher.role}</Text></View>{!publisher.active ? <Text className="text-[11px] font-medium text-red-600">Acesso desactivado</Text> : null}</View>
            </View>
            <CaretRightIcon size={19} color="#94A3B8" />
          </Pressable>
        )) : null}

        {!isLoading && !isError && filtered.length === 0 ? (
          <View className="items-center rounded-xl border border-slate-200 bg-white px-6 py-10">
            <MagnifyingGlassIcon size={30} color="#94A3B8" />
            <Text className="mt-3 text-base font-semibold text-slate-800">Nenhum membro encontrado</Text>
            <Text className="mt-1 text-center text-sm text-slate-500">Experimente pesquisar por outro nome ou telefone.</Text>
          </View>
        ) : null}

        <Pressable onPress={() => router.push('/coordenador/publicadores/convite' as never)} className="mt-3 min-h-12 flex-row items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4">
          <UserPlusIcon size={19} color="#2563EB" />
          <Text className="text-sm font-semibold text-blue-700">Convidar publicador</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
