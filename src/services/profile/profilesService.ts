import { supabase } from "@/src/lib/supabase";
import {
    getMyContext,
    getUserId,
    ServiceError,
    unwrap,
    Update,
    Row,
} from "../shared/ServiceError";

export type MyProfile = Row<'profiles'> & {
    congregation: Pick<Row<'congregations'>, 'id' | 'name' | 'timezone'> | null;
};

export const profilesService = {
    async getMyProfile(): Promise<MyProfile> {
        const id = await getUserId();

        const { data, error } = await supabase
            .from('profiles')
            .select('*, congregation:congregations(id, name, timezone)')
            .eq('id', id)
            .single();

        if (error) {
            throw new ServiceError(error.message, error.code);
        }

        if (!data) {
            throw new ServiceError('Perfil não encontrado.');
        }

        // O tipo gerado pelo PostgREST não resolve correctamente esta relação
        // nomeada no schema actual; validamos a resposta e declaramos o contrato.
        return data as unknown as MyProfile;
    },

    async updateMyProfile(changes: Pick<Update<'profiles'>, 'full_name' | 'phone'>) {
        const id = await getUserId();

        return unwrap(
            await supabase
                .from('profiles')
                .update(changes)
                .eq('id', id)
                .select()
                .single()
        );
    },

    async listMembers({ includeInactive = false } = {}) {
        let query = supabase
            .from('profiles')
            .select('*')
            .order('full_name');

        if (!includeInactive) {
            query = query.eq('is_active', true);
        }

        return unwrap(await query);
    },

    async setRole(profileId: string, role: 'publisher' | 'coordinator') {
        const { profileId: myProfileId, role: myRole } = await getMyContext();

        if (myRole !== 'coordinator') {
            throw new ServiceError('Apenas coordenadores podem alterar funções.');
        }

        if (profileId === myProfileId) {
            throw new ServiceError('Não pode alterar a função da sua própria conta.');
        }

        return unwrap(
            await supabase
                .from('profiles')
                .update({ role })
                .eq('id', profileId)
                .select()
                .single()
        );
    },

    async setActive(profileId: string, isActive: boolean) {
        const { profileId: myProfileId, role: myRole } = await getMyContext();

        if (myRole !== 'coordinator') {
            throw new ServiceError('Apenas coordenadores podem alterar o estado dos membros.');
        }

        if (profileId === myProfileId) {
            throw new ServiceError('Não pode desactivar ou reactivar a sua própria conta.');
        }

        return unwrap(
            await supabase
                .from('profiles')
                .update({ is_active: isActive })
                .eq('id', profileId)
                .select()
                .single()
        );
    },
};
