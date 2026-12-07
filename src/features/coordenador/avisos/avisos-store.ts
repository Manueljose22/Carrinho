import { create } from 'zustand';
import type { Notice, NoticeCategory, NoticeInput } from './avisos-types';
import { avisosService } from './avisos-service';

export type { Notice, NoticeCategory, NoticeInput } from './avisos-types';

type NoticeStore = {
  notices: Notice[];
  createNotice: (input: NoticeInput) => Promise<void>;
  updateNotice: (id: string, input: NoticeInput) => Promise<void>;
  togglePinned: (id: string) => void;
  toggleArchived: (id: string) => void;
  acknowledgeNotice: (id: string) => void;
};

export const useNoticeStore = create<NoticeStore>((set) => ({
  notices: avisosService.getInitialData(),
  createNotice: async (input) => {
    const notices = await avisosService.create(input);
    set({ notices });
  },
  updateNotice: async (id, input) => {
    const notices = await avisosService.update(id, input);
    set({ notices });
  },
  togglePinned: (id) => {
    void avisosService.togglePinned(id).then((notices) => set({ notices }));
  },
  toggleArchived: (id) => {
    void avisosService.toggleArchived(id).then((notices) => set({ notices }));
  },
  acknowledgeNotice: (id) => {
    void avisosService.acknowledge(id).then((notices) => set({ notices }));
  },
}));
