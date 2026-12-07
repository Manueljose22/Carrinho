import { create } from 'zustand';
import type { Shift, ShiftInput } from './turnos-types';
import { turnosService } from './turnos-service';
import { useNoticeStore } from '../avisos/avisos-store';

type ShiftStore = {
  shifts: Shift[];
  createShift: (input: ShiftInput) => void;
  updateShift: (id: string, input: ShiftInput) => void;
  cancelShift: (id: string) => void;
  reactivateShift: (id: string) => void;
  addPublisher: (id: string, name: string) => void;
  removePublisher: (id: string, name: string) => void;
};

function formatShiftDate(date: string) {
  const [year, month, day] = date.split('-');
  return day && month && year ? `${day}/${month}/${year}` : date;
}

function shiftDescription(shift: Pick<Shift, 'date' | 'start' | 'end' | 'place'>) {
  return `${formatShiftDate(shift.date)}, das ${shift.start} às ${shift.end}, em ${shift.place}`;
}

export const useShiftStore = create<ShiftStore>((set, get) => ({
  shifts: turnosService.getInitialData(),

  createShift: (input) => {
    void turnosService.create(input).then((shifts) => {
      set({ shifts });
      const created = shifts[shifts.length - 1];
      if (!created) return;
      useNoticeStore.getState().createNotice({
        title: `Novo turno na escala — ${created.place}`,
        category: 'Alteração de escala',
        message: `Foi criado um novo turno: ${shiftDescription(created)}. Consulte a escala para ver os detalhes e inscrever-se.`,
        pinned: true,
      });
    });
  },

  updateShift: (id, input) => {
    const previous = get().shifts.find((shift) => shift.id === id);
    if (!previous || previous.cancelled) return;

    void turnosService.update(id, input).then((shifts) => {
      set({ shifts });
      const updated = shifts.find((shift) => shift.id === id);
      if (!updated) return;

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
    });
  },

  cancelShift: (id) => {
    const shift = get().shifts.find((item) => item.id === id);
    if (!shift || shift.cancelled) return;

    void turnosService.cancel(id).then((shifts) => {
      set({ shifts });
      const registered = shift.publishers.length
        ? ` Publicadores inscritos: ${shift.publishers.join(', ')}.`
        : '';
      useNoticeStore.getState().createNotice({
        title: `Turno cancelado — ${shift.place}`,
        category: 'Urgente',
        message: `O turno de ${shiftDescription(shift)} foi cancelado.${registered} Consulte a escala para verificar outras opções.`,
        pinned: true,
      });
    });
  },

  reactivateShift: (id) => {
    const shift = get().shifts.find((item) => item.id === id);
    if (!shift || !shift.cancelled) return;

    void turnosService.reactivate(id).then((shifts) => {
      set({ shifts });
      useNoticeStore.getState().createNotice({
        title: `Turno reactivado — ${shift.place}`,
        category: 'Alteração de escala',
        message: `O turno de ${shiftDescription(shift)} foi reactivado e voltou a estar disponível na escala.`,
        pinned: true,
      });
    });
  },

  addPublisher: (id, name) => {
    void turnosService.addPublisher(id, name).then((shifts) => set({ shifts }));
  },

  removePublisher: (id, name) => {
    void turnosService.removePublisher(id, name).then((shifts) => set({ shifts }));
  },
}));
