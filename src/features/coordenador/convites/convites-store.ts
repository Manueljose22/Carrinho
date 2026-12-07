import { create } from 'zustand';
import type { PublisherRole } from '../publicadores/publicadores-store';

export type InviteStatus = 'pending' | 'accepted' | 'expired' | 'cancelled';

export type PublisherInvite = {
  id: string;
  name: string;
  role: PublisherRole;
  code: string;
  createdAt: string;
  expiresAt: string;
  status: InviteStatus;
};

type InviteStore = {
  invites: PublisherInvite[];
  createInvite: (name: string, role: PublisherRole) => PublisherInvite;
  cancelInvite: (id: string) => void;
  setInviteStatus: (id: string, status: InviteStatus) => void;
};

const initialInvites: PublisherInvite[] = [
  {
    id: 'invite-demo-1',
    name: 'Convite de demonstração',
    role: 'Publicador',
    code: 'MAIANGA-4829',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'pending',
  },
  {
    id: 'invite-demo-2',
    name: 'Convite de demonstração 2',
    role: 'Publicador',
    code: 'MAIANGA-7316',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'pending',
  },
];

function generateCode(existing: PublisherInvite[]) {
  let code = '';
  do {
    code = `MAIANGA-${String(Math.floor(1000 + Math.random() * 9000))}`;
  } while (existing.some((invite) => invite.code === code));
  return code;
}

export const useInviteStore = create<InviteStore>((set, get) => ({
  invites: initialInvites,
  createInvite: (name, role) => {
    const now = new Date();
    const invite: PublisherInvite = {
      id: `invite-${Date.now()}`,
      name: name.trim(),
      role,
      code: generateCode(get().invites),
      createdAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'pending',
    };
    set((state) => ({ invites: [invite, ...state.invites] }));
    return invite;
  },
  cancelInvite: (id) => set((state) => ({
    invites: state.invites.map((invite) => invite.id === id && invite.status === 'pending' ? { ...invite, status: 'cancelled' } : invite),
  })),
  setInviteStatus: (id, status) => set((state) => ({
    invites: state.invites.map((invite) => invite.id === id ? { ...invite, status } : invite),
  })),
}));
