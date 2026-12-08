import type { PublisherRole } from '../publicadores/publicadores-types';
import type { InviteStatus, PublisherInvite } from './convites-types';

export interface ConvitesService {
  getInitialData(): PublisherInvite[];
  create(name: string, role: PublisherRole): Promise<PublisherInvite>;
  cancel(id: string): Promise<PublisherInvite[]>;
  setStatus(id: string, status: InviteStatus): Promise<PublisherInvite[]>;
}

const demoInvites: PublisherInvite[] = [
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

class LocalConvitesService implements ConvitesService {
  private invites = demoInvites.map((invite) => ({ ...invite }));

  getInitialData(): PublisherInvite[] {
    return this.invites.map((invite) => ({ ...invite }));
  }

  async create(name: string, role: PublisherRole): Promise<PublisherInvite> {
    const now = new Date();
    const invite: PublisherInvite = {
      id: `invite-${Date.now()}`,
      name: name.trim(),
      role,
      code: generateCode(this.invites),
      createdAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'pending',
    };
    this.invites = [invite, ...this.invites];
    return { ...invite };
  }

  async cancel(id: string): Promise<PublisherInvite[]> {
    this.invites = this.invites.map((invite) =>
      invite.id === id && invite.status === 'pending'
        ? { ...invite, status: 'cancelled' }
        : invite,
    );
    return this.getInitialData();
  }

  async setStatus(id: string, status: InviteStatus): Promise<PublisherInvite[]> {
    this.invites = this.invites.map((invite) =>
      invite.id === id ? { ...invite, status } : invite,
    );
    return this.getInitialData();
  }
}

export const convitesService: ConvitesService = new LocalConvitesService();
