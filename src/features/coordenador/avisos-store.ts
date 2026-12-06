import { create } from 'zustand';

export type NoticeCategory = 'Geral' | 'Alteração de escala' | 'Importante' | 'Urgente';

export type Notice = {
  id: string;
  title: string;
  category: NoticeCategory;
  message: string;
  pinned: boolean;
  archived: boolean;
  acknowledged: boolean;
  createdAt: string;
};

export type NoticeInput = Pick<Notice, 'title' | 'category' | 'message' | 'pinned'>;

type NoticeStore = {
  notices: Notice[];
  createNotice: (input: NoticeInput) => void;
  updateNotice: (id: string, input: NoticeInput) => void;
  togglePinned: (id: string) => void;
  toggleArchived: (id: string) => void;
  acknowledgeNotice: (id: string) => void;
};

const demoNotices: Notice[] = [
  {
    id: 'notice-urgent-1',
    title: 'Cancelamento temporário no Largo 1.º de Maio',
    category: 'Urgente',
    message: 'Os turnos da tarde de hoje estão cancelados devido a evento municipal. Por favor, confirme que leu este aviso.',
    pinned: true,
    archived: false,
    acknowledged: false,
    createdAt: '2026-12-06T07:30:00.000Z',
  },
  {
    id: 'notice-schedule-1',
    title: 'Obras junto ao Largo do Kinaxixi',
    category: 'Alteração de escala',
    message: 'Durante esta semana, o carrinho deverá ser posicionado na entrada norte da praça, junto ao jardim.',
    pinned: true,
    archived: false,
    acknowledged: true,
    createdAt: '2026-12-06T06:30:00.000Z',
  },
  {
    id: 'notice-important-1',
    title: 'Novas publicações para Dezembro',
    category: 'Importante',
    message: 'Já estão disponíveis os novos exemplares na estante da sala de apoio do Salão do Reino.',
    pinned: false,
    archived: false,
    acknowledged: true,
    createdAt: '2026-12-03T09:00:00.000Z',
  },
  {
    id: 'notice-general-1',
    title: 'Manutenção dos carrinhos',
    category: 'Geral',
    message: 'Caso note alguma roda presa ou capa danificada, informe o coordenador ao devolver o carrinho.',
    pinned: false,
    archived: false,
    acknowledged: true,
    createdAt: '2026-11-29T09:00:00.000Z',
  },
];

export const useNoticeStore = create<NoticeStore>((set) => ({
  notices: demoNotices,
  createNotice: (input) => set((state) => ({
    notices: [{ ...input, id: `notice-${Date.now()}`, archived: false, acknowledged: false, createdAt: new Date().toISOString() }, ...state.notices],
  })),
  updateNotice: (id, input) => set((state) => ({
    notices: state.notices.map((notice) => notice.id === id ? { ...notice, ...input } : notice),
  })),
  togglePinned: (id) => set((state) => ({
    notices: state.notices.map((notice) => notice.id === id ? { ...notice, pinned: !notice.pinned } : notice),
  })),
  toggleArchived: (id) => set((state) => ({
    notices: state.notices.map((notice) => notice.id === id ? { ...notice, archived: !notice.archived } : notice),
  })),
  acknowledgeNotice: (id) => set((state) => ({
    notices: state.notices.map((notice) => notice.id === id ? { ...notice, acknowledged: true } : notice),
  })),
}));
