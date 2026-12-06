import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArchiveIcon, CheckIcon, CheckCircleIcon, InfoIcon, NewspaperIcon, PushPinIcon, WarningCircleIcon } from 'phosphor-react-native';

type NoticeKind = 'urgent' | 'schedule' | 'important' | 'general';
type Notice = { id: string; kind: NoticeKind; label: string; date: string; title: string; body: string; pinned?: boolean; needsAcknowledgement?: boolean };

const initialNotices: Notice[] = [
  { id: 'urgent-1', kind: 'urgent', label: 'Urgente', date: 'Hoje, 07:30', title: 'Cancelamento temporário no Largo 1.º de Maio', body: 'Os turnos da tarde de hoje estão cancelados devido a evento municipal. Por favor, confirme que leu este aviso.', pinned: true, needsAcknowledgement: true },
  { id: 'schedule-1', kind: 'schedule', label: 'Alteração de escala', date: '06 Dez', title: 'Obras junto ao Largo do Kinaxixi', body: 'Durante esta semana, o carrinho deverá ser posicionado na entrada norte da praça, junto ao jardim.', pinned: true },
  { id: 'important-1', kind: 'important', label: 'Importante', date: '03 Dez', title: 'Novas publicações para Dezembro', body: 'Já estão disponíveis os novos exemplares na estante da sala de apoio do Salão do Reino.' },
  { id: 'general-1', kind: 'general', label: 'Geral', date: '29 Nov', title: 'Manutenção dos carrinhos', body: 'Caso note alguma roda presa ou capa danificada, informe o coordenador ao devolver o carrinho.' },
];

const styles: Record<NoticeKind, { bg: string; fg: string; border?: string }> = {
  urgent: { bg: '#FEE2E2', fg: '#991B1B', border: '#DC2626' },
  schedule: { bg: '#FEF3C7', fg: '#92400E' },
  important: { bg: '#EFF6FF', fg: '#1E3A8A' },
  general: { bg: '#F1F5F9', fg: '#0F172A' },
};

function NoticeIcon({ kind, color }: { kind: NoticeKind; color: string }) {
  if (kind === 'urgent') return <WarningCircleIcon size={15} color={color} weight="fill" />;
  if (kind === 'schedule') return <PushPinIcon size={15} color={color} weight="fill" />;
  if (kind === 'important') return <InfoIcon size={15} color={color} weight="fill" />;
  return <NewspaperIcon size={15} color={color} />;
}

export default function NoticesScreen() {
  const [notices, setNotices] = useState(initialNotices);
  const [archived, setArchived] = useState<string[]>([]);
  const [showArchived, setShowArchived] = useState(false);
  const visible = useMemo(() => notices.filter(n => archived.includes(n.id) === showArchived), [notices, archived, showArchived]);
  const pinned = visible.filter(n => n.pinned);
  const recent = visible.filter(n => !n.pinned);

  const renderNotice = (notice: Notice) => {
    const palette = styles[notice.kind];
    const read = notice.id === 'urgent-1' && !notice.needsAcknowledgement;
    return (
      <View key={notice.id} className="gap-3 rounded-xl border bg-white p-4" style={{ borderColor: notice.kind === 'urgent' && notice.needsAcknowledgement ? palette.border : '#E2E8F0' }}>
        <View className="flex-row items-center justify-between gap-2">
          <View className="flex-row items-center gap-1.5 rounded-full px-2.5 py-1" style={{ backgroundColor: palette.bg }}>
            <NoticeIcon kind={notice.kind} color={palette.fg} />
            <Text className="text-[11px] font-semibold" style={{ color: palette.fg }}>{notice.label}</Text>
          </View>
          <Text className="text-[11px] text-slate-500">{notice.date}</Text>
        </View>
        <View>
          <Text className="text-base font-semibold leading-6 text-slate-900">{notice.title}</Text>
          <Text className="mt-1 text-sm leading-5 text-slate-500">{notice.body}</Text>
        </View>
        {notice.needsAcknowledgement && (
          <Pressable onPress={() => setNotices(current => current.map(n => n.id === notice.id ? { ...n, needsAcknowledgement: false } : n))} disabled={read} className={`min-h-12 w-full flex-row items-center justify-center gap-2 rounded-lg px-4 ${read ? 'bg-green-100' : 'bg-blue-600 active:bg-blue-800'}`}>
            {read ? <CheckCircleIcon size={18} color="#166534" /> : <CheckIcon size={18} color="#FFFFFF" />}
            <Text className={`text-sm font-semibold ${read ? 'text-green-800' : 'text-white'}`}>{read ? 'Leitura confirmada' : 'Confirmar leitura'}</Text>
          </Pressable>
        )}
        <Pressable onPress={() => Alert.alert(showArchived ? 'Restaurar aviso?' : 'Arquivar aviso?', showArchived ? 'O aviso voltará à lista principal.' : 'O aviso será movido para os arquivados.', [{ text: 'Cancelar', style: 'cancel' }, { text: showArchived ? 'Restaurar' : 'Arquivar', onPress: () => setArchived(ids => showArchived ? ids.filter(id => id !== notice.id) : [...ids, notice.id]) }])} className="self-end flex-row items-center gap-1 rounded-md px-2 py-1">
          <ArchiveIcon size={15} color="#64748B" />
          <Text className="text-xs font-medium text-slate-500">{showArchived ? 'Restaurar' : 'Arquivar'}</Text>
        </Pressable>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <View className="border-b border-slate-200 bg-white px-4 pb-3 pt-3">
        <View className="flex-row items-center justify-between gap-3">
          <View className="flex-1">
            <Text className="text-xl font-bold text-slate-900">Avisos</Text>
            <Text className="mt-1 text-xs text-slate-500">Quadro de informações da congregação</Text>
          </View>
          <Pressable onPress={() => setShowArchived(value => !value)} className="min-h-11 items-center justify-center rounded-lg px-3 active:bg-blue-50">
            <Text className="text-xs font-semibold text-blue-600">{showArchived ? 'Ver avisos' : 'Arquivados'}</Text>
          </Pressable>
        </View>
      </View>
      <ScrollView className="flex-1" contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 30, gap: 20 }} showsVerticalScrollIndicator={false}>
        {pinned.length > 0 && <View className="gap-3"><Text className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Fixados no topo</Text>{pinned.map(renderNotice)}</View>}
        {recent.length > 0 && <View className="gap-3"><Text className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{showArchived ? 'Avisos arquivados' : 'Recentes'}</Text>{recent.map(renderNotice)}</View>}
        {visible.length === 0 && <View className="items-center rounded-xl border border-slate-200 bg-white px-6 py-10"><ArchiveIcon size={30} color="#94A3B8" /><Text className="mt-3 text-base font-semibold text-slate-800">{showArchived ? 'Ainda não há avisos arquivados' : 'Sem avisos publicados'}</Text><Text className="mt-1 text-center text-sm leading-5 text-slate-500">Os avisos publicados pelo coordenador aparecerão aqui.</Text></View>}
      </ScrollView>
    </SafeAreaView>
  );
}
