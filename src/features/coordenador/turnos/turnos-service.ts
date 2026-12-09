import { shiftsService } from '../../../services/shifts/shiftsService';
import type { Shift, ShiftInput } from './turnos-types';

export interface TurnosService {
  list(from: Date, to: Date): Promise<Shift[]>;
  getById(id: string): Promise<Shift>;
  create(input: ShiftInput): Promise<Shift>;
  update(id: string, input: ShiftInput): Promise<Shift>;
  cancel(id: string): Promise<Shift>;
  reactivate(id: string): Promise<Shift>;
  addPublisher(shiftId: string, profileId: string): Promise<Shift>;
  removePublisher(shiftId: string, signupId: string): Promise<Shift>;
}

type ShiftRecord = Awaited<ReturnType<typeof shiftsService.getById>>;

function dateInLuanda(value: string) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Luanda',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(value));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

function timeInLuanda(value: string) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Luanda',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(value));
}

function toIsoInLuanda(date: string, time: string) {
  return new Date(`${date}T${time}:00+01:00`).toISOString();
}

function toShift(record: ShiftRecord): Shift {
  // get_shift_roster já devolve apenas inscrições activas e usa full_name directamente.
  // Mantemos o fallback para o formato antigo, caso algum serviço ainda o utilize.
  const signups = (record.signups ?? []).map((signup: any) => ({
    id: signup.id as string,
    profileId: signup.profile_id as string,
    name: signup.full_name ?? signup.profile?.full_name ?? 'Publicador',
  }));

  return {
    id: record.id,
    date: dateInLuanda(record.starts_at),
    start: timeInLuanda(record.starts_at),
    end: timeInLuanda(record.ends_at),
    placeId: record.service_point_id,
    place: record.service_point?.name ?? 'Ponto de serviço',
    publishers: signups.map((signup: { name: string }) => signup.name),
    signups,
    capacity: record.max_participants as 2 | 3,
    instructions: record.notes ?? '',
    cancelled: record.status === 'cancelled',
  };
}

function toDatabaseInput(input: ShiftInput) {
  if (!input.placeId) {
    throw new Error('Selecciona um ponto de serviço válido.');
  }

  return {
    service_point_id: input.placeId,
    starts_at: toIsoInLuanda(input.date, input.start),
    ends_at: toIsoInLuanda(input.date, input.end),
    max_participants: input.capacity,
    notes: input.instructions.trim() || null,
  };
}

export const turnosService: TurnosService = {
  async list(from, to) {
    const records = await shiftsService.listByRange(from, to, { includeCancelled: true });
    return records.map((record) => toShift(record as ShiftRecord));
  },

  async getById(id) {
    return toShift(await shiftsService.getById(id) as ShiftRecord);
  },

  async create(input) {
    const created = await shiftsService.create({
      ...toDatabaseInput(input),
      status: 'open',
    });
    return toShift(await shiftsService.getById(created.id) as ShiftRecord);
  },

  async update(id, input) {
    await shiftsService.update(id, toDatabaseInput(input));
    return toShift(await shiftsService.getById(id) as ShiftRecord);
  },

  async cancel(id) {
    await shiftsService.setStatus(id, 'cancelled');
    return toShift(await shiftsService.getById(id) as ShiftRecord);
  },

  async reactivate(id) {
    await shiftsService.setStatus(id, 'open');
    return toShift(await shiftsService.getById(id) as ShiftRecord);
  },

  async addPublisher(shiftId, profileId) {
    await shiftsService.addPublisherByCoordinator(shiftId, profileId);
    return toShift(await shiftsService.getById(shiftId) as ShiftRecord);
  },

  async removePublisher(shiftId, signupId) {
    await shiftsService.removePublisherByCoordinator(shiftId, signupId);
    return toShift(await shiftsService.getById(shiftId) as ShiftRecord);
  },
};
