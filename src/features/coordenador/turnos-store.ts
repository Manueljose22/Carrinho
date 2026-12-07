import { create } from 'zustand';
import { useNoticeStore } from './avisos-store';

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

function formatShiftDate(date: string) {
  const [year, month, day] = date.split('-');
  return day && month && year ? `${day}/${month}/${year}` : date;
}

function shiftDescription(shift: Pick<Shift, 'date' | 'start' | 'end' | 'place'>) {
  return `${formatShiftDate(shift.date)}, das ${shift.start} às ${shift.end}, em ${shift.place}`;
}

export const useShiftStore = create<ShiftStore>((set, get) => ({
  shifts: demoShifts,
  createShift: (input) => {
    const shift: Shift = {
      ...input,
      id: `shift-${Date.now()}`,
      publishers: input.publishers ?? [],
      cancelled: false,
    };

    set((state) => ({ shifts: [...state.shifts, shift] }));
    useNoticeStore.getState().createNotice({
      title: `Novo turno na escala — ${shift.place}`,
      category: 'Alteração de escala',
      message: `Foi criado um novo turno: ${shiftDescription(shift)}. Consulte a escala para ver os detalhes e inscrever-se.`,
      pinned: true,
    });
  },
  updateShift: (id, input) => {
    const previous = get().shifts.find((shift) => shift.id === id);
    if (!previous || previous.cancelled) return;

    const updated: Shift = {
      ...previous,
      ...input,
      id,
      publishers: input.publishers ?? previous.publishers,
      cancelled: input.cancelled ?? previous.cancelled,
    };

    set((state) => ({
      shifts: state.shifts.map((shift) => shift.id === id && !shift.cancelled ? updated : shift),
    }));

    const changed = previous.date !== updated.date
      || previous.start !== updated.start
      || previous.end !== updated.end
      || previous.place !== updated.place
      || previous.capacity !== updated.capacity
      || previous.instructions !== updated.instructions;

    if (changed) {
      useNoticeStore.getState().createNotice({
        title: `Turno actualizado — ${updated.place}`,
        category: 'Alteração de escala',
        message: `Um turno foi actualizado. Antes: ${shiftDescription(previous)}. Agora: ${shiftDescription(updated)}. Consulte a escala para confirmar os novos detalhes.`,
        pinned: true,
      });
    }
  },
  cancelShift: (id) => {
    const shift = get().shifts.find((item) => item.id === id);
    if (!shift || shift.cancelled) return;

    set((state) => ({
      shifts: state.shifts.map((item) => item.id === id ? { ...item, cancelled: true } : item),
    }));

    const registered = shift.publishers.length
      ? ` Publicadores inscritos: ${shift.publishers.join(', ')}.`
      : '';
    useNoticeStore.getState().createNotice({
      title: `Turno cancelado — ${shift.place}`,
      category: 'Urgente',
      message: `O turno de ${shiftDescription(shift)} foi cancelado.${registered} Consulte a escala para verificar outras opções.`,
      pinned: true,
    });
  },
  reactivateShift: (id) => {
    const shift = get().shifts.find((item) => item.id === id);
    if (!shift || !shift.cancelled) return;

    set((state) => ({
      shifts: state.shifts.map((item) => item.id === id ? { ...item, cancelled: false } : item),
    }));

    useNoticeStore.getState().createNotice({
      title: `Turno reactivado — ${shift.place}`,
      category: 'Alteração de escala',
      message: `O turno de ${shiftDescription(shift)} foi reactivado e voltou a estar disponível na escala.`,
      pinned: true,
    });
  },
  addPublisher: (id, name) => set((state) => ({
    shifts: state.shifts.map((shift) => shift.id === id && !shift.cancelled && !shift.publishers.includes(name) && shift.publishers.length < shift.capacity ? { ...shift, publishers: [...shift.publishers, name] } : shift),
  })),
  removePublisher: (id, name) => set((state) => ({
    shifts: state.shifts.map((shift) => shift.id === id && !shift.cancelled ? { ...shift, publishers: shift.publishers.filter((publisher) => publisher !== name) } : shift),
  })),
}));
