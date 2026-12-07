import { supabase } from '@/src/lib/supabase';
import { Database } from '@/src/types/database.types';
import type { PostgrestError } from '@supabase/supabase-js';

type T = Database['public']['Tables'];
export type Row<K extends keyof T> = T[K]['Row'];
export type Insert<K extends keyof T> = T[K]['Insert'];
export type Update<K extends keyof T> = T[K]['Update'];

export class ServiceError extends Error {
    constructor(message: string, public code?: string) {
        super(message);
        this.name = 'ServiceError';
    }
}

const FRIENDLY: Record<string, string> = {
    '23505': 'Este registo já existe.',
    '42501': 'Não tem permissão para esta ação.',
    PGRST116: 'Registo não encontrado.',
};

export function unwrap<D>(
    res: { data: D | null; error: PostgrestError | null }
): NonNullable<D> {
    if (res.error) {
        const msg = FRIENDLY[res.error.code] ?? res.error.message;
        throw new ServiceError(msg, res.error.code);
    }

    if (res.data === null) {
        throw new ServiceError('Não foi possível obter os dados.');
    }

    return res.data as NonNullable<D>;
}

export async function getUserId(): Promise<string> {
    const { data } = await supabase.auth.getSession();
    const id = data.session?.user.id;
    if (!id) throw new ServiceError('Sessão expirada. Inicie sessão novamente.');
    return id;
}

export async function getMyContext() {
    const id = await getUserId();
    const profile = unwrap<Pick<Row<'profiles'>, 'id' | 'congregation_id' | 'role'>>(
        await supabase.from('profiles').select('id, congregation_id, role').eq('id', id).single()
    );
    return { profileId: profile.id, congregationId: profile.congregation_id, role: profile.role };
}
