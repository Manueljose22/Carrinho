import { create } from 'zustand';

export type Shift = {
  id: string;
  date: string;
  start: string;
  end: string;
  place: string;
  publishers: string[];
  capacity: 2 | 3;
  instructions: string;
  cancelled: boolean;
};

type ShiftInput = Omit<Shift, 'id' | 'publishers' | 'cancelled'> & {
  id?: string;
  publishers?: string[];
  cancelled?: boolean;
};

type ShiftStore = {
  shifts: Shift[];
  createShift: (input: ShiftInput) => void;
  updateShift: (id: string, input: ShiftInput) => void;
  cancelShift: (id: string) => void;
  reactivateShift: (id: string) => void;
  addPublisher: (id: string, name: string) => void;
  removePublisher: (id: string, name: string) => void;
};

const demoShifts: Shift[] = [
  { id: 'shift-1', date: '2026-12-08', start: '08:00', end: '10:00', place: 'Praça da Independência', publishers: ['Mateus Domingos', 'Ana Paula'], capacity: 2, instructions: '', cancelled: false },
  { id: 'shift-2', date: '2026-12-08', start: '10:00', end: '12:00', place: 'Largo do Kinaxixi', publishers: ['João Baptista'], capacity: 2, instructions: '', cancelled: false },
  { id: 'shift-3', date: '2026-12-08', start: '14:00', end: '16:00', place: 'Marginal de Luanda', publishers: [], capacity: 2, instructions: '', cancelled: false },
];

export const useShiftStore = create<ShiftStore>((set) => ({
  shifts: demoShifts,
  createShift: (input) => set((state) => ({
    shifts: [...state.shifts, { ...input, id: `shift-${Date.now()}`, publishers: input.publishers ?? [], cancelled: false }],
  })),
  updateShift: (id, input) => set((state) => ({
    shifts: state.shifts.map((shift) => shift.id === id && !shift.cancelled ? { ...shift, ...input, id, publishers: input.publishers ?? shift.publishers, cancelled: input.cancelled ?? shift.cancelled } : shift),
  })),
  cancelShift: (id) => set((state) => ({
    shifts: state.shifts.map((shift) => shift.id === id ? { ...shift, cancelled: true } : shift),
  })),
  reactivateShift: (id) => set((state) => ({
    shifts: state.shifts.map((shift) => shift.id === id ? { ...shift, cancelled: false } : shift),
  })),
  addPublisher: (id, name) => set((state) => ({
    shifts: state.shifts.map((shift) => shift.id === id && !shift.cancelled && !shift.publishers.includes(name) && shift.publishers.length < shift.capacity ? { ...shift, publishers: [...shift.publishers, name] } : shift),
  })),
  removePublisher: (id, name) => set((state) => ({
    shifts: state.shifts.map((shift) => shift.id === id && !shift.cancelled ? { ...shift, publishers: shift.publishers.filter((publisher) => publisher !== name) } : shift),
  })),
}));
