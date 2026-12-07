import { supabase } from "@/src/lib/supabase";
import { getMyContext, getUserId, ServiceError, unwrap, Update } from "../shared/ServiceError";





export const profilesService = {

    async getMyProfile() {
        const id = await getUserId();

        return unwrap(
            await supabase
                .from('profiles')
                .select('*, congregation:congregations(id, name, timezone)')
                .eq('id', id)
                .single()
        );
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

    // --- Gestão de membros: apenas coordenadores ---

    async setRole(profileId: string, role: 'publisher' | 'coordinator') {

        const { role: myRole } = await getMyContext();

        if (myRole !== 'coordinator') {
            throw new ServiceError(
                'Apenas coordenadores podem alterar funções.'
            );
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

        const { role: myRole } = await getMyContext();

        if (myRole !== 'coordinator') {
            throw new ServiceError(
                'Apenas coordenadores podem alterar o estado dos membros.'
            );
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
