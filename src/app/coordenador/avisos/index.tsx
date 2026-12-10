import { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeftIcon, ArchiveIcon, BellIcon, PlusIcon, PushPinIcon, CaretRightIcon } from 'phosphor-react-native';
import { useNoticeStore, type Notice, type NoticeCategory } from '../../../features/coordenador/avisos/avisos-store';

const categories: NoticeCategory[] = ['Geral', 'Alteração de escala', 'Importante', 'Urgente'];
const palette: Record<NoticeCategory, { bg: string; text: string }> = {
  Geral: { bg: '#F1F5F9', text: '#334155' },
  'Alteração de escala': { bg: '#FEF3C7', text: '#92400E' },
  Importante: { bg: '#EFF6FF', text: '#1E40AF' },
  Urgente: { bg: '#FEE2E2', text: '#991B1B' },
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('pt-AO', { day: '2-digit', month: 'short' });
}

export default function ManageNoticesScreen() {
  const router = useRouter();
  const notices = useNoticeStore((state) => state.notices);
  const togglePinned = useNoticeStore((state) => state.togglePinned);
  const loadNotices = useNoticeStore((state) => state.loadNotices);
  const loading = useNoticeStore((state) => state.loading);
  const error = useNoticeStore((state) => state.error);
  useEffect(() => { void loadNotices(true); }, [loadNotices]);
  const toggleArchived = useNoticeStore((state) => state.toggleArchived);
  const [showArchived, setShowArchived] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);

  const visible = useMemo(() => notices
    .filter((notice) => notice.archived === showArchived)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt)), [notices, showArchived]);

  const confirmArchive = (notice: Notice) => Alert.alert(
    notice.archived ? 'Restaurar aviso?' : 'Arquivar aviso?',
    notice.archived ? 'O aviso voltará ao quadro principal.' : 'O aviso deixará de aparecer no quadro dos publicadores.',
    [
      { text: 'Cancelar', style: 'cancel' },
      { text: notice.archived ? 'Restaurar' : 'Arquivar', onPress: () => toggleArchived(notice.id) },
    ],
  );

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <View className="border-b border-slate-200 bg-white px-4 pb-4 pt-2">
        <View className="flex-row items-center">
          <Pressable onPress={() => router.back()} className="mr-2 h-10 w-10 items-center justify-center rounded-full">
            <ArrowLeftIcon size={22} color="#0F172A" />
          </Pressable>
          <View className="flex-1">
            <Text className="text-xl font-bold text-slate-900">Gestão de avisos</Text>
            <Text className="mt-0.5 text-xs text-slate-500">Quadro de comunicação da congregação</Text>
          </View>
          <Pressable onPress={() => router.push('/coordenador/avisos/novo' as never)} className="h-11 w-11 items-center justify-center rounded-xl bg-blue-600">
            <PlusIcon size={22} color="#FFFFFF" weight="bold" />
          </Pressable>
        </View>
        <View className="mt-4 flex-row gap-2">
          <View className="flex-1 rounded-xl bg-blue-50 p-3">
            <Text className="text-2xl font-bold text-blue-900">{notices.filter((n) => !n.archived).length}</Text>
            <Text className="mt-1 text-xs text-blue-800">Publicados</Text>
          </View>
          <View className="flex-1 rounded-xl border border-slate-200 bg-white p-3">
            <Text className="text-2xl font-bold text-slate-900">{notices.filter((n) => !n.archived && n.pinned).length}</Text>
            <Text className="mt-1 text-xs text-slate-500">Fixados no topo</Text>
          </View>
          <View className="flex-1 rounded-xl bg-slate-100 p-3">
            <Text className="text-2xl font-bold text-slate-800">{notices.filter((n) => n.archived).length}</Text>
            <Text className="mt-1 text-xs text-slate-600">Arquivados</Text>
          </View>
        </View>
      </View>

      <View className="flex-row items-center justify-between px-4 pt-4">
        <Text className="text-base font-bold text-slate-900">{showArchived ? 'Histórico de avisos' : 'Avisos publicados'}</Text>
        <Pressable onPress={() => setShowArchived((value) => !value)} className="flex-row items-center gap-1 rounded-lg px-2 py-2">
          <ArchiveIcon size={16} color="#2563EB" />
          <Text className="text-xs font-semibold text-blue-700">{showArchived ? 'Ver publicados' : 'Ver arquivados'}</Text>
        </Pressable>
      </View>

      {error ? <Text className="px-4 pt-2 text-sm text-red-600">{error}</Text> : null}
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 10, paddingBottom: 32, gap: 12 }} showsVerticalScrollIndicator={false}>
        {loading && visible.length === 0 ? <Text className="text-center text-sm text-slate-500">A carregar avisos...</Text> : null}
        {visible.map((notice) => {
          const colors = palette[notice.category];
          return (
            <View key={notice.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <View className="flex-row items-center justify-between gap-2">
                <View className="flex-row items-center gap-1.5 rounded-full px-2.5 py-1" style={{ backgroundColor: colors.bg }}>
                  <Text className="text-[11px] font-semibold" style={{ color: colors.text }}>{notice.category}</Text>
                </View>
                <Text className="text-[11px] text-slate-500">{formatDate(notice.createdAt)}</Text>
              </View>
              <Text className="mt-3 text-base font-semibold text-slate-900">{notice.title}</Text>
              <Text className="mt-1 text-sm leading-5 text-slate-500" numberOfLines={3}>{notice.message}</Text>
              {notice.category === 'Urgente' ? (
                <View className="mt-3 flex-row items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5">
                  <View className="flex-row items-center gap-2">
                    <BellIcon size={16} color="#64748B" />
                    <Text className="text-xs font-semibold text-slate-700">
                      {notice.readConfirmations.length} {notice.readConfirmations.length === 1 ? 'confirmação' : 'confirmações'}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => setSelectedNotice(notice)}
                    className="flex-row items-center gap-1 rounded-lg px-2 py-1.5"
                    accessibilityRole="button"
                    accessibilityLabel={`Ver confirmações de leitura de ${notice.title}`}
                  >
                    <Text className="text-xs font-semibold text-blue-700">Ver detalhes</Text>
                    <CaretRightIcon size={14} color="#2563EB" />
                  </Pressable>
                </View>
              ) : null}
              {notice.pinned && !notice.archived ? (
                <View className="mt-3 flex-row items-center gap-1">
                  <PushPinIcon size={14} color="#2563EB" weight="fill" />
                  <Text className="text-xs font-medium text-blue-700">Fixado no topo do quadro</Text>
                </View>
              ) : null}
              <View className="mt-4 flex-row items-center gap-2 border-t border-slate-100 pt-3">
                {!notice.archived ? (
                  <Pressable onPress={() => togglePinned(notice.id)} className="min-h-10 flex-1 flex-row items-center justify-center gap-1.5 rounded-lg bg-blue-50 px-2">
                    <PushPinIcon size={16} color="#2563EB" />
                    <Text className="text-xs font-semibold text-blue-700">{notice.pinned ? 'Desafixar' : 'Fixar'}</Text>
                  </Pressable>
                ) : null}
                <Pressable onPress={() => router.push({ pathname: '/coordenador/avisos/editar', params: { id: notice.id } } as never)} className="min-h-10 flex-1 flex-row items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-2">
                  <Text className="text-xs font-semibold text-slate-700">Editar</Text>
                  <CaretRightIcon size={14} color="#64748B" />
                </Pressable>
                <Pressable onPress={() => confirmArchive(notice)} className="min-h-10 flex-1 flex-row items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-2">
                  <ArchiveIcon size={15} color="#64748B" />
                  <Text className="text-xs font-semibold text-slate-600">{notice.archived ? 'Restaurar' : 'Arquivar'}</Text>
                </Pressable>
              </View>
            </View>
          );
        })}
        {visible.length === 0 ? (
          <View className="items-center rounded-xl border border-slate-200 bg-white px-6 py-10">
            <BellIcon size={30} color="#94A3B8" />
            <Text className="mt-3 text-base font-semibold text-slate-800">{showArchived ? 'Sem avisos arquivados' : 'Ainda não há avisos'}</Text>
            <Text className="mt-1 text-center text-sm leading-5 text-slate-500">{showArchived ? 'Os avisos arquivados aparecerão aqui.' : 'Crie o primeiro aviso para os publicadores.'}</Text>
          </View>
        ) : null}
      </ScrollView>

      <Modal
        visible={selectedNotice !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedNotice(null)}
      >
        <View className="flex-1 justify-end bg-black/40">
          <View className="max-h-[78%] rounded-t-3xl bg-white px-5 pb-8 pt-5">
            <View className="mb-4 flex-row items-center justify-between">
              <View className="flex-1 pr-3">
                <Text className="text-lg font-bold text-slate-900">Confirmações de leitura</Text>
                <Text className="mt-1 text-xs text-slate-500" numberOfLines={2}>{selectedNotice?.title}</Text>
              </View>
              <Pressable
                onPress={() => setSelectedNotice(null)}
                className="h-10 w-10 items-center justify-center rounded-full bg-slate-100"
                accessibilityRole="button"
                accessibilityLabel="Fechar detalhes"
              >
                <Text className="text-xl text-slate-600">×</Text>
              </Pressable>
            </View>
            <View className="mb-3 rounded-xl bg-blue-50 p-3">
              <Text className="text-sm font-semibold text-blue-900">
                {selectedNotice?.readConfirmations.length ?? 0} {(selectedNotice?.readConfirmations.length ?? 0) === 1 ? 'publicador confirmou a leitura' : 'publicadores confirmaram a leitura'}
              </Text>
            </View>
            {selectedNotice && selectedNotice.readConfirmations.length > 0 ? (
              <FlatList
                data={selectedNotice.readConfirmations}
                keyExtractor={(item) => item.profileId}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 12 }}
                renderItem={({ item }) => (
                  <View className="flex-row items-center justify-between border-b border-slate-100 py-3">
                    <Text className="mr-3 flex-1 text-sm font-medium text-slate-800">{item.fullName}</Text>
                    <Text className="text-xs text-slate-500">
                      {new Date(item.readAt).toLocaleDateString('pt-AO', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </Text>
                  </View>
                )}
              />
            ) : (
              <View className="items-center py-8">
                <BellIcon size={28} color="#94A3B8" />
                <Text className="mt-3 text-sm font-medium text-slate-700">Ainda não há confirmações.</Text>
                <Text className="mt-1 text-xs text-slate-500">Os publicadores que confirmarem a leitura aparecerão aqui.</Text>
              </View>
            )}
            <Pressable
              onPress={() => setSelectedNotice(null)}
              className="mt-3 min-h-12 items-center justify-center rounded-xl bg-blue-600"
            >
              <Text className="text-sm font-semibold text-white">Fechar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
