import { supabase } from "@/src/lib/supabase";
import { getMyContext, Insert, ServiceError, unwrap, Update } from "../shared/ServiceError";

const SHIFT_SELECT = `
  *,
  service_point:service_points(
    id,
    name,
    service_address,
    pickup_address,
    notes,
    service_latitude,
    service_longitude,
    pickup_latitude,
    pickup_longitude
  )
`;

type NewShift = Omit<Insert<'shifts'>,'id' | 'congregation_id' | 'created_by'>;

type ShiftStatus = 'open' | 'closed' | 'cancelled';

type ShiftParticipant = {
  id: string;
  profile_id: string;
  full_name: string;
};

async function attachShiftRoster<T extends { id: string; max_participants: number }>(shifts: T[]) {
  if (shifts.length === 0) return [];

  const roster = unwrap(await supabase.rpc('get_shift_roster', {
    p_shift_ids: shifts.map((shift) => shift.id),
  })) as {
    shift_id: string;
    active_count: number;
    is_signed_up: boolean;
    participants: ShiftParticipant[];
  }[];

  const rosterByShift = new Map(roster.map((item) => [item.shift_id, item]));

  return shifts.map((shift) => {
    const summary = rosterByShift.get(shift.id);
    const activeCount = summary?.active_count ?? 0;

    return {
      ...shift,
      signups: summary?.participants ?? [],
      signupCount: activeCount,
      isSignedUp: summary?.is_signed_up ?? false,
      availableSpots: Math.max(0, shift.max_participants - activeCount),
    };
  });
}


let subscriptionSequence = 0;

export const shiftsService = {
  async listByRange(
    from: Date,
    to: Date,
    opts: {
      servicePointId?: string;
      includeCancelled?: boolean;
    } = {}
  ) {
    const { congregationId } = await getMyContext();

    if (!congregationId) {
      throw new ServiceError('Não estás associado a nenhuma congregação.');
    }

    let query = supabase
      .from('shifts')
      .select(SHIFT_SELECT)
      .eq('congregation_id', congregationId)
      .gte('starts_at', from.toISOString())
      .lt('starts_at', to.toISOString())
      .eq('signups.status', 'active')
      .order('starts_at');

    if (opts.servicePointId) {
      query = query.eq('service_point_id', opts.servicePointId);
    }

    if (!opts.includeCancelled) {
      query = query.neq('status', 'cancelled');
    }

    const shifts = unwrap(await query);
    return attachShiftRoster(shifts);
  },

 
async getById(id: string) {
  const { congregationId } = await getMyContext();

  if (!congregationId) {
    throw new ServiceError('Não estás associado a nenhuma congregação.');
  }

  const { data, error } = await supabase
    .from('shifts')
    .select(SHIFT_SELECT)
    .eq('id', id)
    .eq('congregation_id', congregationId)
    .eq('signups.status', 'active')
    .single();

  if (error) {
    throw new ServiceError(error.message, error.code);
  }

  if (!data) {
    throw new ServiceError('Turno não encontrado.');
  }

  const [enriched] = await attachShiftRoster([data]);
  return enriched;
},


  // --- Participação pessoal (publicadores e coordenadores) ---

  async signupForShift(shiftId: string) {
    const { congregationId } = await getMyContext();

    if (!congregationId) {
      throw new ServiceError('Não estás associado a nenhuma congregação.');
    }

    // A função RPC valida disponibilidade, duplicados e pertença à congregação.
    return unwrap(
      await supabase.rpc('signup_for_shift', { p_shift_id: shiftId })
    );
  },

  async cancelSignup(signupId: string) {
    const { congregationId } = await getMyContext();

    if (!congregationId) {
      throw new ServiceError('Não estás associado a nenhuma congregação.');
    }

    return unwrap(
      await supabase.rpc('cancel_shift_signup', { p_signup_id: signupId })
    );
  },

  async listMySignups() {
    const { profileId, congregationId } = await getMyContext();

    if (!congregationId) {
      throw new ServiceError('Não estás associado a nenhuma congregação.');
    }

    return unwrap(
      await supabase
        .from('shift_signups')
        .select(`
          id,
          status,
          signed_up_at,
          cancelled_at,
          shift:shifts(
            id,
            starts_at,
            ends_at,
            status,
            max_participants,
            service_point:service_points(id, name, service_address)
          )
        `)
        .eq('profile_id', profileId)
        .order('signed_up_at', { ascending: false })
    );
  },

  // --- Coordenadores ---

  async create(input: NewShift): Promise<{ id: string }> {
    const { congregationId, profileId, role } = await getMyContext();

    if (role !== 'coordinator') {
      throw new ServiceError('Apenas coordenadores podem criar turnos.');
    }

    if (!congregationId) {
      throw new ServiceError('Não estás associado a nenhuma congregação.');
    }

    const created = unwrap(
      await supabase
        .from('shifts')
        .insert({
          ...input,
          congregation_id: congregationId,
          created_by: profileId,
        })
        .select('id')
        .single()
    ) as { id: string };

    return { id: created.id };
  },

  async createMany(inputs: NewShift[]) {
    const { congregationId, profileId, role } = await getMyContext();

    if (role !== 'coordinator') {
      throw new ServiceError('Apenas coordenadores podem criar turnos.');
    }

    if (!congregationId) {
      throw new ServiceError('Não estás associado a nenhuma congregação.');
    }

    if (inputs.length === 0) {
      return [];
    }

    const rows = inputs.map((input) => ({
      ...input,
      congregation_id: congregationId,
      created_by: profileId,
    }));

    return unwrap(
      await supabase
        .from('shifts')
        .insert(rows)
        .select()
    );
  },

  async update(
    id: string,
    changes: Omit<
      Update<'shifts'>,
      'id' | 'congregation_id' | 'created_by'
    >
  ) {
    const { congregationId, role } = await getMyContext();

    if (role !== 'coordinator') {
      throw new ServiceError('Apenas coordenadores podem actualizar turnos.');
    }

    if (!congregationId) {
      throw new ServiceError('Não estás associado a nenhuma congregação.');
    }

    return unwrap(
      await supabase
        .from('shifts')
        .update(changes)
        .eq('id', id)
        .eq('congregation_id', congregationId)
        .select()
        .single()
    );
  },

  async setStatus(id: string, status: ShiftStatus) {
    return shiftsService.update(id, { status });
  },

  async addPublisherByCoordinator(shiftId: string, profileId: string) {
    const { congregationId, role } = await getMyContext();

    if (role !== 'coordinator') {
      throw new ServiceError('Apenas coordenadores podem gerir inscrições.');
    }

    if (!congregationId) {
      throw new ServiceError('Não estás associado a nenhuma congregação.');
    }

    return unwrap(
      await supabase.rpc('coordinator_add_shift_signup', {
        p_shift_id: shiftId,
        p_profile_id: profileId,
      })
    );
  },

  async removePublisherByCoordinator(shiftId: string, signupId: string) {
    const { congregationId, role } = await getMyContext();

    if (role !== 'coordinator') {
      throw new ServiceError('Apenas coordenadores podem gerir inscrições.');
    }

    if (!congregationId) {
      throw new ServiceError('Não estás associado a nenhuma congregação.');
    }

    return unwrap(
      await supabase
        .from('shift_signups')
        .update({ status: 'cancelled', cancelled_at: new Date().toISOString() })
        .eq('id', signupId)
        .eq('shift_id', shiftId)
        .select()
        .single()
    );
  },

  // --- Tempo real ---

  subscribe(onChange: () => void) {
    const channelName = `shifts-live-${++subscriptionSequence}`;

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'shifts',
        },
        onChange
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'shift_signups',
        },
        onChange
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },
};
