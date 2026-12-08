import { profilesService } from '../../../services/profile/profilesService';
import type { Publisher, PublisherRole } from './publicadores-types';

type Profile = Awaited<ReturnType<typeof profilesService.listMembers>>[number];

function toPublisher(profile: Profile): Publisher {
  return {
    id: profile.id,
    name: profile.full_name,
    phone: profile.phone ?? '',
    role: profile.role === 'coordinator' ? 'Coordenador' : 'Publicador',
    active: profile.is_active,
  };
}

export const publicadoresService = {
  async list(): Promise<Publisher[]> {
    const profiles = await profilesService.listMembers({ includeInactive: true });
    return profiles.map(toPublisher);
  },

  async updateRole(id: string, role: PublisherRole): Promise<Publisher> {
    const profile = await profilesService.setRole(
      id,
      role === 'Coordenador' ? 'coordinator' : 'publisher',
    );
    return toPublisher(profile);
  },

  async setActive(id: string, active: boolean): Promise<Publisher> {
    const profile = await profilesService.setActive(id, active);
    return toPublisher(profile);
  },
};
