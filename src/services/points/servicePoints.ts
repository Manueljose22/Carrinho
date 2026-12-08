import { supabase } from "@/src/lib/supabase";
import { getMyContext, Insert, Row, ServiceError, unwrap, Update } from "../shared/ServiceError";



type ServicePoint = Row<'service_points'>;
type NewServicePoint = Omit<Insert<'service_points'>, 'id' | 'congregation_id'>;
type ServicePointChanges = Omit<Update<'service_points'>, 'id' | 'congregation_id'>;

export const servicePointsService = {
    
  async list({ includeInactive = false }: { includeInactive?: boolean } = {}): Promise<ServicePoint[]> {
    const { congregationId } = await getMyContext();

    if (!congregationId) {
      throw new ServiceError('Não estás associado a nenhuma congregação.');
    }

    let query = supabase
      .from('service_points')
      .select('*')
      .eq('congregation_id', congregationId)
      .order('name');

    if (!includeInactive) {
      query = query.eq('is_active', true);
    }

    return unwrap<ServicePoint[]>(await query);
  },

  async getById(id: string): Promise<ServicePoint> {
    const { congregationId } = await getMyContext();

    if (!congregationId) {
      throw new ServiceError('Não estás associado a nenhuma congregação.');
    }

    return unwrap<ServicePoint>(
      await supabase
        .from('service_points')
        .select('*')
        .eq('id', id)
        .eq('congregation_id', congregationId)
        .single()
    );
  },

  // --- Coordenadores ---

  async create(input: NewServicePoint): Promise<ServicePoint> {
    const { congregationId, role } = await getMyContext();

    if (role !== 'coordinator') {
      throw new ServiceError('Apenas coordenadores podem criar locais.');
    }

    if (!congregationId) {
      throw new ServiceError('Não estás associado a nenhuma congregação.');
    }

    return unwrap<ServicePoint>(
      await supabase
        .from('service_points')
        .insert({
          ...input,
          congregation_id: congregationId,
        })
        .select()
        .single()
    );
  },

  async update(id: string, changes: ServicePointChanges): Promise<ServicePoint> {
    
    const { congregationId, role } = await getMyContext();

    if (role !== 'coordinator') {
      throw new ServiceError('Apenas coordenadores podem actualizar locais.');
    }

    if (!congregationId) {
      throw new ServiceError('Não estás associado a nenhuma congregação.');
    }

    return unwrap<ServicePoint>(
      await supabase
        .from('service_points')
        .update(changes)
        .eq('id', id)
        .eq('congregation_id', congregationId)
        .select()
        .single()
    );
  },

  async setActive(id: string, isActive: boolean): Promise<ServicePoint> {
    return servicePointsService.update(id, {
      is_active: isActive,
    });
  },
};
