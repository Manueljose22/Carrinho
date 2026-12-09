import { servicePointsService } from '../../../services/points/servicePoints';
import { geocodeServiceAddress } from '../../../services/geocoding/geocodeServiceAddress';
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
    latitude: point.service_latitude,
    longitude: point.service_longitude,
  };
}

async function resolveCoordinates(
  address: string,
  current?: ServicePoint,
): Promise<{ service_latitude: number | null; service_longitude: number | null }> {
  const addressChanged = current?.service_address.trim().toLocaleLowerCase('pt-AO')
    !== address.trim().toLocaleLowerCase('pt-AO');

  if (current && !addressChanged
    && current.service_latitude !== null
    && current.service_longitude !== null) {
    return {
      service_latitude: current.service_latitude,
      service_longitude: current.service_longitude,
    };
  }

  const coordinates = await geocodeServiceAddress(address);
  if (coordinates) {
    return {
      service_latitude: coordinates.latitude,
      service_longitude: coordinates.longitude,
    };
  }

  // Não manter coordenadas antigas quando o endereço foi alterado.
  return {
    service_latitude: addressChanged ? null : current?.service_latitude ?? null,
    service_longitude: addressChanged ? null : current?.service_longitude ?? null,
  };
}

export const locaisService = {
  async list(): Promise<ServiceLocation[]> {
    const points = await servicePointsService.list({ includeInactive: true });
    return points.map(toServiceLocation);
  },

  async create(input: ServiceLocationInput): Promise<ServiceLocation> {
    const coordinates = await resolveCoordinates(input.address);
    const point = await servicePointsService.create({
      name: input.name.trim(),
      service_address: input.address.trim(),
      pickup_address: input.pickup.trim(),
      notes: input.instructions.trim() || null,
      is_active: input.active,
      ...coordinates,
    });
    return toServiceLocation(point);
  },

  async update(id: string, input: ServiceLocationInput): Promise<ServiceLocation> {
    const current = await servicePointsService.getById(id);
    const coordinates = await resolveCoordinates(input.address, current);
    const point = await servicePointsService.update(id, {
      name: input.name.trim(),
      service_address: input.address.trim(),
      pickup_address: input.pickup.trim(),
      notes: input.instructions.trim() || null,
      is_active: input.active,
      ...coordinates,
    });
    return toServiceLocation(point);
  },

  async setActive(id: string, isActive: boolean): Promise<ServiceLocation> {
    const point = await servicePointsService.setActive(id, isActive);
    return toServiceLocation(point);
  },
};
