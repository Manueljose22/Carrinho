import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArchiveIcon, CheckIcon, CheckCircleIcon, InfoIcon, NewspaperIcon, PushPinIcon, WarningCircleIcon } from 'phosphor-react-native';
import { useNoticeStore, type Notice, type NoticeCategory } from '../../features/coordenador/avisos/avisos-store';
import { EmptyState } from '../../components/states/InterfaceStates';

const styles: Record<NoticeCategory, { bg: string; fg: string }> = {
  Urgente: { bg: '#FEE2E2', fg: '#991B1B' },
  'Alteração de escala': { bg: '#FEF3C7', fg: '#92400E' },
  Importante: { bg: '#EFF6FF', fg: '#1E3A8A' },
  Geral: { bg: '#F1F5F9', fg: '#0F172A' },
};

function NoticeIcon({ category, color }: { category: NoticeCategory; color: string }) {
  if (category === 'Urgente') return <WarningCircleIcon size={15} color={color} weight="fill" />;
  if (category === 'Alteração de escala') return <PushPinIcon size={15} color={color} weight="fill" />;
  if (category === 'Importante') return <InfoIcon size={15} color={color} weight="fill" />;
  return <NewspaperIcon size={15} color={color} />;
}

function formatDate(value: string) {
  const date = new Date(value);
  const today = new Date();
  if (date.toDateString() === today.toDateString()) {
    return `Hoje, ${date.toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })}`;
  }
  return date.toLocaleDateString('pt-AO', { day: '2-digit', month: 'short' });
}

export default function NoticesScreen() {
  const notices = useNoticeStore((state) => state.notices);
  const acknowledgeNotice = useNoticeStore((state) => state.acknowledgeNotice);
  const loadNotices = useNoticeStore((state) => state.loadNotices);
  const loading = useNoticeStore((state) => state.loading);
  const error = useNoticeStore((state) => state.error);
  useEffect(() => { void loadNotices(false); }, [loadNotices]);
  const toggleArchived = useNoticeStore((state) => state.toggleArchived);
  const [showArchived, setShowArchived] = useState(false);

  const visible = useMemo(() => notices
    .filter((notice) => notice.archived === showArchived)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt)), [notices, showArchived]);

  const renderNotice = (notice: Notice) => {
    const palette = styles[notice.category];
    const urgentUnread = notice.category === 'Urgente' && !notice.acknowledged;
    return (
      <View key={notice.id} className="gap-3 rounded-xl border bg-white p-4" style={{ borderColor: urgentUnread ? '#DC2626' : '#E2E8F0' }}>
        <View className="flex-row items-center justify-between gap-2">
          <View className="flex-row items-center gap-1.5 rounded-full px-2.5 py-1" style={{ backgroundColor: palette.bg }}>
            <NoticeIcon category={notice.category} color={palette.fg} />
            <Text className="text-[11px] font-semibold" style={{ color: palette.fg }}>{notice.category}</Text>
          </View>
          <Text className="text-[11px] text-slate-500">{formatDate(notice.createdAt)}</Text>
        </View>
        <View>
          <Text className="text-base font-semibold leading-6 text-slate-900">{notice.title}</Text>
          <Text className="mt-1 text-sm leading-5 text-slate-500">{notice.message}</Text>
        </View>
        {notice.pinned && !showArchived ? (
          <View className="flex-row items-center gap-1">
            <PushPinIcon size={14} color="#2563EB" weight="fill" />
            <Text className="text-xs font-medium text-blue-700">Fixado no topo</Text>
          </View>
        ) : null}
        {urgentUnread && !showArchived ? (
          <Pressable onPress={() => acknowledgeNotice(notice.id)} className="min-h-12 w-full flex-row items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 active:bg-blue-800">
            <CheckIcon size={18} color="#FFFFFF" />
            <Text className="text-sm font-semibold text-white">Confirmar leitura</Text>
          </Pressable>
        ) : null}
        {notice.category === 'Urgente' && notice.acknowledged ? (
          <View className="flex-row items-center gap-2">
            <CheckCircleIcon size={17} color="#166534" />
            <Text className="text-xs font-medium text-green-800">Leitura confirmada</Text>
          </View>
        ) : null}
        <Pressable onPress={() => Alert.alert(showArchived ? 'Restaurar aviso?' : 'Arquivar aviso?', showArchived ? 'O aviso voltará à lista principal.' : 'O aviso será movido para os arquivados.', [
          { text: 'Cancelar', style: 'cancel' },
          { text: showArchived ? 'Restaurar' : 'Arquivar', onPress: () => toggleArchived(notice.id) },
        ])} className="self-end flex-row items-center gap-1 rounded-md px-2 py-1">
          <ArchiveIcon size={15} color="#64748B" />
          <Text className="text-xs font-medium text-slate-500">{showArchived ? 'Restaurar' : 'Arquivar'}</Text>
        </Pressable>
      </View>
    );
  };

  const pinned = visible.filter((notice) => notice.pinned && !showArchived);
  const recent = visible.filter((notice) => showArchived || !notice.pinned);

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <View className="border-b border-slate-200 bg-white px-4 pb-3 pt-3">
        <View className="flex-row items-center justify-between gap-3">
          <View className="flex-1">
            <Text className="text-xl font-bold text-slate-900">Avisos</Text>
            <Text className="mt-1 text-xs text-slate-500">Quadro de informações da congregação</Text>
          </View>
          <Pressable onPress={() => setShowArchived((value) => !value)} className="min-h-11 items-center justify-center rounded-lg px-3 active:bg-blue-50">
            <Text className="text-xs font-semibold text-blue-600">{showArchived ? 'Ver avisos' : 'Arquivados'}</Text>
          </Pressable>
        </View>
      </View>
      <ScrollView className="flex-1" contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 30, gap: 20 }} showsVerticalScrollIndicator={false}>
        {loading && visible.length === 0 ? <Text className="text-center text-sm text-slate-500">A carregar avisos...</Text> : null}
        {error ? <Text className="text-center text-sm text-red-600">{error}</Text> : null}
        {pinned.length > 0 ? <View className="gap-3"><Text className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Fixados no topo</Text>{pinned.map(renderNotice)}</View> : null}
        {recent.length > 0 ? <View className="gap-3"><Text className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{showArchived ? 'Avisos arquivados' : 'Recentes'}</Text>{recent.map(renderNotice)}</View> : null}
        {visible.length === 0 ? (
          <EmptyState
            title={showArchived ? 'Ainda não há avisos arquivados' : 'Sem avisos publicados'}
            description="Os avisos publicados pelo coordenador aparecerão aqui."
            icon={<ArchiveIcon size={27} color="#2563EB" />}
          />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
