import { create } from 'zustand';
import type { PublisherRole } from '../publicadores/publicadores-types';
import type { InviteStatus, PublisherInvite } from './convites-types';
import { convitesService } from './convites-service';

export type { InviteStatus, PublisherInvite } from './convites-types';

type InviteStore = {
  invites: PublisherInvite[];
  createInvite: (name: string, role: PublisherRole) => Promise<PublisherInvite>;
  cancelInvite: (id: string) => void;
  setInviteStatus: (id: string, status: InviteStatus) => void;
};

export const useInviteStore = create<InviteStore>((set) => ({
  invites: convitesService.getInitialData(),
  createInvite: async (name, role) => {
    const invite = await convitesService.create(name, role);
    set((state) => ({ invites: [invite, ...state.invites] }));
    return invite;
  },
  cancelInvite: (id) => {
    void convitesService.cancel(id).then((invites) => set({ invites }));
  },
  setInviteStatus: (id, status) => {
    void convitesService.setStatus(id, status).then((invites) => set({ invites }));
  },
}));
