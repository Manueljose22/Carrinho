import { create } from 'zustand';
import type { Publisher, PublisherRole } from './publicadores-types';
import { publicadoresService } from './publicadores-service';

export type { Publisher, PublisherRole } from './publicadores-types';

type PublisherStore = {
  publishers: Publisher[];
  updateRole: (id: string, role: PublisherRole) => void;
  toggleActive: (id: string) => void;
};

export const usePublisherStore = create<PublisherStore>((set, get) => ({
  publishers: [],
  updateRole: (id, role) => {
    void publicadoresService.updateRole(id, role).then((updated) =>
      set((state) => ({
        publishers: state.publishers.map((publisher) => publisher.id === id ? updated : publisher),
      })),
    );
  },
  toggleActive: (id) => {
    const current = get().publishers.find((publisher) => publisher.id === id);
    if (!current) return;
    void publicadoresService.setActive(id, !current.active).then((updated) =>
      set((state) => ({
        publishers: state.publishers.map((publisher) => publisher.id === id ? updated : publisher),
      })),
    );
  },
}));
