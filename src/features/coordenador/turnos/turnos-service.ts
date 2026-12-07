import type { Shift, ShiftInput } from './turnos-types';

export interface TurnosService {
  getInitialData(): Shift[];
  create(input: ShiftInput): Promise<Shift[]>;
  update(id: string, input: ShiftInput): Promise<Shift[]>;
  cancel(id: string): Promise<Shift[]>;
  reactivate(id: string): Promise<Shift[]>;
  addPublisher(id: string, name: string): Promise<Shift[]>;
  removePublisher(id: string, name: string): Promise<Shift[]>;
}

const demoShifts: Shift[] = [
  { id: 'shift-1', date: '2026-12-08', start: '08:00', end: '10:00', placeId: 'location-1', place: 'Praça da Independência', publishers: ['Mateus Domingos', 'Ana Paula'], capacity: 2, instructions: '', cancelled: false },
  { id: 'shift-2', date: '2026-12-08', start: '10:00', end: '12:00', placeId: 'location-2', place: 'Largo do Kinaxixi', publishers: ['João Baptista'], capacity: 2, instructions: '', cancelled: false },
  { id: 'shift-3', date: '2026-12-08', start: '14:00', end: '16:00', placeId: null, place: 'Marginal de Luanda', publishers: [], capacity: 2, instructions: '', cancelled: false },
];

class LocalTurnosService implements TurnosService {
  private shifts = demoShifts.map((shift) => ({ ...shift, publishers: [...shift.publishers] }));

  getInitialData() {
    return this.shifts.map((shift) => ({ ...shift, publishers: [...shift.publishers] }));
  }

  async create(input: ShiftInput) {
    const shift: Shift = {
      ...input,
      id: `shift-${Date.now()}`,
      publishers: input.publishers ?? [],
      cancelled: false,
    };
    this.shifts = [...this.shifts, shift];
    return this.getInitialData();
  }

  async update(id: string, input: ShiftInput) {
    this.shifts = this.shifts.map((shift) => {
      if (shift.id !== id || shift.cancelled) return shift;
      return {
        ...shift,
        ...input,
        id,
        publishers: input.publishers ?? shift.publishers,
        cancelled: input.cancelled ?? shift.cancelled,
      };
    });
    return this.getInitialData();
  }

  async cancel(id: string) {
    this.shifts = this.shifts.map((shift) =>
      shift.id === id && !shift.cancelled ? { ...shift, cancelled: true } : shift
    );
    return this.getInitialData();
  }

  async reactivate(id: string) {
    this.shifts = this.shifts.map((shift) =>
      shift.id === id && shift.cancelled ? { ...shift, cancelled: false } : shift
    );
    return this.getInitialData();
  }

  async addPublisher(id: string, name: string) {
    this.shifts = this.shifts.map((shift) =>
      shift.id === id
      && !shift.cancelled
      && !shift.publishers.includes(name)
      && shift.publishers.length < shift.capacity
        ? { ...shift, publishers: [...shift.publishers, name] }
        : shift
    );
    return this.getInitialData();
  }

  async removePublisher(id: string, name: string) {
    this.shifts = this.shifts.map((shift) =>
      shift.id === id && !shift.cancelled
        ? { ...shift, publishers: shift.publishers.filter((publisher) => publisher !== name) }
        : shift
    );
    return this.getInitialData();
  }
}

export const turnosService: TurnosService = new LocalTurnosService();
