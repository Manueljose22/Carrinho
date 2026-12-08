import type { PublisherRole } from '../publicadores/publicadores-types';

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
