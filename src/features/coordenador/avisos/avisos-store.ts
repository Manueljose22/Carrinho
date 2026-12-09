import { create } from 'zustand';
import type { Notice, NoticeInput } from './avisos-types';
import { avisosService } from './avisos-service';

export type { Notice, NoticeCategory, NoticeInput } from './avisos-types';

type NoticeStore = {
  notices: Notice[];
  loading: boolean;
  error: string | null;
  loadNotices: (coordinator?: boolean) => Promise<void>;
  createNotice: (input: NoticeInput) => Promise<void>;
  updateNotice: (id: string, input: NoticeInput) => Promise<void>;
  togglePinned: (id: string) => Promise<void>;
  toggleArchived: (id: string) => Promise<void>;
  acknowledgeNotice: (id: string) => Promise<void>;
};

export const useNoticeStore = create<NoticeStore>((set) => ({
  notices: avisosService.getInitialData(),
  loading: false,
  error: null,
  loadNotices: async (coordinator = false) => {
    set({ loading: true, error: null });
    try {
      set({ notices: await avisosService.list(coordinator) });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Não foi possível carregar os avisos.' });
    } finally {
      set({ loading: false });
    }
  },
  createNotice: async (input) => {
    set({ notices: await avisosService.create(input), error: null });
  },
  updateNotice: async (id, input) => {
    set({ notices: await avisosService.update(id, input), error: null });
  },
  togglePinned: async (id) => {
    set({ notices: await avisosService.togglePinned(id), error: null });
  },
  toggleArchived: async (id) => {
    set({ notices: await avisosService.toggleArchived(id), error: null });
  },
  acknowledgeNotice: async (id) => {
    set({ notices: await avisosService.acknowledge(id), error: null });
  },
}));
