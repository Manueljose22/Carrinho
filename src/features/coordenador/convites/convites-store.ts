import { create } from 'zustand';
import type { PublisherInvite } from './convites-types';
import { convitesService } from './convites-service';

export type { InviteStatus, PublisherInvite } from './convites-types';

type InviteStore = {
  invites: PublisherInvite[];
  loadInvites: () => Promise<void>;
  createInvite: () => Promise<PublisherInvite & { token: string }>;
  cancelInvite: (id: string) => Promise<void>;
};

export const useInviteStore = create<InviteStore>((set) => ({
  invites: [],
  loadInvites: async () => {
    const invites = await convitesService.list();
    set({ invites });
  },
  createInvite: async () => {
    const invite = await convitesService.create();
    set((state) => ({ invites: [invite, ...state.invites] }));
    return invite;
  },
  cancelInvite: async (id) => {
    await convitesService.cancel(id);
    set((state) => ({
      invites: state.invites.map((invite) =>
        invite.id === id ? { ...invite, status: 'cancelled' } : invite,
      ),
    }));
  },
}));
