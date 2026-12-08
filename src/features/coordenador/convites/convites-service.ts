import { invitationsService } from '../../../services/invitations/invitationsService';
import type { InviteStatus, PublisherInvite } from './convites-types';

type InvitationRow = Awaited<ReturnType<typeof invitationsService.list>>[number];

function mapInvitation(invite: InvitationRow): PublisherInvite {
  const expired = !invite.used_at && new Date(invite.expires_at).getTime() <= Date.now();
  return {
    id: invite.id,
    name: invite.used_by?.full_name ?? 'Convite para publicador',
    role: 'Publicador',
    createdAt: invite.created_at,
    expiresAt: invite.expires_at,
    status: invite.used_at ? 'accepted' : expired ? 'expired' : 'pending',
  };
}

export const convitesService = {
  async list(): Promise<PublisherInvite[]> {
    const invitations = await invitationsService.list();
    return invitations.map(mapInvitation);
  },

  async create(): Promise<PublisherInvite & { token: string }> {
    const invitation = await invitationsService.create(7);
    return {
      id: invitation.id,
      name: 'Convite para publicador',
      role: 'Publicador',
      createdAt: new Date().toISOString(),
      expiresAt: invitation.expires_at,
      status: 'pending',
      code: invitation.token,
      token: invitation.token,
    };
  },

  async cancel(id: string): Promise<void> {
    await invitationsService.revoke(id);
  },
};
