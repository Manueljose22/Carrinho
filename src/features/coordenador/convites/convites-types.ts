export type InviteStatus = 'pending' | 'accepted' | 'expired' | 'cancelled';

export type PublisherInvite = {
  id: string;
  name: string;
  role: 'Publicador';
  code?: string;
  createdAt: string;
  expiresAt: string;
  status: InviteStatus;
};
