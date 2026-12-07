import { create } from 'zustand';
import type { Publisher, PublisherRole } from './publicadores-types';
import { publicadoresService } from './publicadores-service';

export type { Publisher, PublisherRole } from './publicadores-types';

type PublisherStore = {
  publishers: Publisher[];
  updateRole: (id: string, role: PublisherRole) => void;
  toggleActive: (id: string) => void;
};

export const usePublisherStore = create<PublisherStore>((set) => ({
  publishers: publicadoresService.getInitialData(),
  updateRole: (id, role) => {
    void publicadoresService.updateRole(id, role).then((publishers) => set({ publishers }));
  },
  toggleActive: (id) => {
    void publicadoresService.toggleActive(id).then((publishers) => set({ publishers }));
  },
}));
