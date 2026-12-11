import { create } from 'zustand';
import type { Shift, ShiftInput } from './turnos-types';
import { turnosService } from './turnos-service';
import { useNoticeStore, type NoticeInput } from '../avisos/avisos-store';
import { shiftNotificationsService } from '../../notificacoes/shift-notifications-service';

type ShiftStore = {
  shifts: Shift[];
  loading: boolean;
  error: string | null;
  range: { from: Date; to: Date } | null;
  loadRange: (from: Date, to: Date) => Promise<void>;
  loadShift: (id: string) => Promise<void>;
  refreshRange: () => Promise<void>;
  createShift: (input: ShiftInput) => Promise<void>;
  updateShift: (id: string, input: ShiftInput) => Promise<void>;
  cancelShift: (id: string) => Promise<void>;
  reactivateShift: (id: string) => Promise<void>;
  addPublisher: (id: string, profileId: string) => Promise<void>;
  removePublisher: (id: string, signupId: string) => Promise<void>;
};

function formatShiftDate(date: string) {
  const [year, month, day] = date.split('-');
  return day && month && year ? `${day}/${month}/${year}` : date;
}

function shiftDescription(shift: Pick<Shift, 'date' | 'start' | 'end' | 'place'>) {
  return `${formatShiftDate(shift.date)}, das ${shift.start} às ${shift.end}, em ${shift.place}`;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Não foi possível concluir a operação.';
}

async function publishShiftNotice(input: NoticeInput) {
  try {
    await useNoticeStore.getState().createNotice(input);
  } catch {
    // A publicação do aviso não deve invalidar uma operação de turno já concluída.
  }
}

async function notifyShiftCancellation(shiftId: string) {
  try {
    const result = await shiftNotificationsService.notifyCancelledShift(shiftId);
    if (result.failed > 0 || (result.uncertain ?? 0) > 0) {
      console.warn(
        `O turno foi cancelado. Tickets rejeitados: ${result.failed}; resultados incertos: ${result.uncertain ?? 0}.`,
      );
    }
  } catch (error) {
    // O cancelamento já foi concluído; uma falha push não deve induzir o coordenador a repetir a operação.
    console.warn('O turno foi cancelado, mas não foi possível enviar as notificações push:', error);
  }
}

export const useShiftStore = create<ShiftStore>((set, get) => ({
  shifts: [],
  loading: false,
  error: null,
  range: null,

  loadRange: async (from, to) => {
    set({ loading: true, error: null, range: { from, to } });
    try {
      const shifts = await turnosService.list(from, to);
      set({ shifts, loading: false });
    } catch (error) {
      set({ loading: false, error: getErrorMessage(error) });
      throw error;
    }
  },

  loadShift: async (id) => {
    try {
      const shift = await turnosService.getById(id);
      set((state) => ({
        shifts: [...state.shifts.filter((item) => item.id !== id), shift],
        error: null,
      }));
    } catch (error) {
      set({ error: getErrorMessage(error) });
      throw error;
    }
  },

  refreshRange: async () => {
    const range = get().range;
    if (range) await get().loadRange(range.from, range.to);
  },

  createShift: async (input) => {
    const created = await turnosService.create(input);
    set((state) => ({
      shifts: [...state.shifts.filter((item) => item.id !== created.id), created],
      error: null,
    }));
    await publishShiftNotice({
      title: `Novo turno na escala — ${created.place}`,
      category: 'Alteração de escala',
      message: `Foi criado um novo turno: ${shiftDescription(created)}. Consulte a escala para ver os detalhes e inscrever-se.`,
      pinned: true,
    });
  },

  updateShift: async (id, input) => {
    const previous = get().shifts.find((shift) => shift.id === id);
    const updated = await turnosService.update(id, input);
    set((state) => ({
      shifts: [...state.shifts.filter((item) => item.id !== id), updated],
      error: null,
    }));

    if (previous) {
      const changed = previous.date !== updated.date
        || previous.start !== updated.start
        || previous.end !== updated.end
        || previous.place !== updated.place
        || previous.capacity !== updated.capacity
        || previous.instructions !== updated.instructions;

      if (changed) {
        await publishShiftNotice({
          title: `Turno actualizado — ${updated.place}`,
          category: 'Alteração de escala',
          message: `Um turno foi actualizado. Antes: ${shiftDescription(previous)}. Agora: ${shiftDescription(updated)}. Consulte a escala para confirmar os novos detalhes.`,
          pinned: true,
        });
      }
    }
  },

  cancelShift: async (id) => {
    const updated = await turnosService.cancel(id);
    set((state) => ({
      shifts: state.shifts.map((item) => item.id === id ? updated : item),
      error: null,
    }));

    // A função no Supabase identifica os inscritos activos e envia uma push individual.
    await notifyShiftCancellation(id);
  },

  reactivateShift: async (id) => {
    const updated = await turnosService.reactivate(id);
    set((state) => ({
      shifts: state.shifts.map((item) => item.id === id ? updated : item),
      error: null,
    }));
    await publishShiftNotice({
      title: `Turno reactivado — ${updated.place}`,
      category: 'Alteração de escala',
      message: `O turno de ${shiftDescription(updated)} foi reactivado e voltou a estar disponível na escala.`,
      pinned: true,
    });
  },

  addPublisher: async (id, profileId) => {
    const updated = await turnosService.addPublisher(id, profileId);
    set((state) => ({
      shifts: state.shifts.map((item) => item.id === id ? updated : item),
      error: null,
    }));
  },

  removePublisher: async (id, signupId) => {
    const updated = await turnosService.removePublisher(id, signupId);
    set((state) => ({
      shifts: state.shifts.map((item) => item.id === id ? updated : item),
      error: null,
    }));
  },
}));
