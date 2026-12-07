import { supabase } from '@/src/lib/supabase';
import { getMyContext, ServiceError, unwrap, Update } from '../shared/ServiceError';


export const congregationsService = {
  
    async getMine() { 
    const { congregationId } = await getMyContext();

    if (!congregationId) {
      throw new ServiceError('Não estás associado a nenhuma congregação.');
    }

    return unwrap(
      await supabase
        .from('congregations')
        .select('*')
        .eq('id', congregationId)
        .single()
    );
  },

  // Apenas coordenadores podem actualizar a congregação.
  async update(changes: Pick<Update<'congregations'>, 'name' | 'address' | 'timezone'>) {
    const { congregationId, role } = await getMyContext();

    if (role !== 'coordenador') {
      throw new ServiceError('Apenas coordenadores podem actualizar a congregação.');
    }

    if (!congregationId) {
      throw new ServiceError('Não estás associado a nenhuma congregação.');
    }

    return unwrap(
      await supabase
        .from('congregations')
        .update(changes)
        .eq('id', congregationId)
        .select()
        .single()
    );
  },
};
