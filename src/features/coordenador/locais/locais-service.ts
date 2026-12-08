import { servicePointsService } from '../../../services/points/servicePoints';
import type { ServiceLocation, ServiceLocationInput } from './locais-types';

type ServicePoint = Awaited<ReturnType<typeof servicePointsService.list>>[number];

function toServiceLocation(point: ServicePoint): ServiceLocation {
  return {
    id: point.id,
    name: point.name,
    address: point.service_address,
    pickup: point.pickup_address ?? '',
    instructions: point.notes ?? '',
    active: point.is_active,
  };
}

export const locaisService = {
  async list(): Promise<ServiceLocation[]> {
    const points = await servicePointsService.list({ includeInactive: true });
    return points.map(toServiceLocation);
  },

  async create(input: ServiceLocationInput): Promise<ServiceLocation> {
    const point = await servicePointsService.create({
      name: input.name.trim(),
      service_address: input.address.trim(),
      pickup_address: input.pickup.trim(),
      notes: input.instructions.trim() || null,
      is_active: input.active,
    });
    return toServiceLocation(point);
  },

  async update(id: string, input: ServiceLocationInput): Promise<ServiceLocation> {
    const point = await servicePointsService.update(id, {
      name: input.name.trim(),
      service_address: input.address.trim(),
      pickup_address: input.pickup.trim(),
      notes: input.instructions.trim() || null,
      is_active: input.active,
    });
    return toServiceLocation(point);
  },

  async toggleActive(id: string): Promise<ServiceLocation> {
    const current = await servicePointsService.getById(id);
    const point = await servicePointsService.setActive(id, !current.is_active);
    return toServiceLocation(point);
  },
};
