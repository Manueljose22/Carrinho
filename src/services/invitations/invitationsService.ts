
import * as Crypto from 'expo-crypto';
import { getMyContext, ServiceError, unwrap } from '../shared/ServiceError';
import { supabase } from '@/src/lib/supabase';


const toHex = (bytes: Uint8Array) =>
    Array.from(bytes, (byte) =>
        byte.toString(16).padStart(2, '0')
    ).join('');

const MAX_EXPIRATION_DAYS = 30;

export const invitationsService = {
    // --- Criar convite ---

    // O token original é devolvido uma única vez.
    // Apenas o hash SHA-256 é guardado na base de dados.
    async create(expiresInDays = 7) {
        const { congregationId, profileId, role } = await getMyContext();

        if (role !== 'coordinator') {
            throw new ServiceError('Apenas coordenadores podem criar convites.');
        }

        if (!congregationId) {
            throw new ServiceError('Não estás associado a nenhuma congregação.');
        }

        if (!Number.isInteger(expiresInDays) || expiresInDays < 1 || expiresInDays > MAX_EXPIRATION_DAYS) {
            throw new ServiceError(
                `A validade do convite deve estar entre 1 e ${MAX_EXPIRATION_DAYS} dias.`
            );
        }

        const token = toHex(
            await Crypto.getRandomBytesAsync(32)
        );

        const tokenHash = await Crypto.digestStringAsync(
            Crypto.CryptoDigestAlgorithm.SHA256,
            token
        );

        const expiresAt = new Date(Date.now() + expiresInDays * 86_400_000).toISOString();

        const invitation = unwrap(
            await supabase
                .from('invitations')
                .insert({
                    congregation_id: congregationId,
                    created_by: profileId,
                    token_hash: tokenHash,
                    expires_at: expiresAt,
                })
                .select('id, expires_at')
                .single()
        );

        return {
            ...invitation,
            token,
        };
    },

    // --- Listar convites ---

    async list() {
        const { congregationId, role } = await getMyContext();

        if (role !== 'coordinator') {
            throw new ServiceError('Apenas coordenadores podem consultar convites.');
        }

        if (!congregationId) {
            throw new ServiceError('Não estás associado a nenhuma congregação.');
        }

        return unwrap(
            await supabase
                .from('invitations')
                .select(`
          id,
          expires_at,
          used_at,
          created_at,
          used_by:profiles!used_by(full_name)
        `)
                .eq('congregation_id', congregationId)
                .order('created_at', { ascending: false })
        );
    },

    // --- Revogar convite ---

    async revoke(id: string) {
        const { congregationId, role } = await getMyContext();

        if (role !== 'coordinator') {
            throw new ServiceError('Apenas coordenadores podem revogar convites.');
        }

        if (!congregationId) {
            throw new ServiceError('Não estás associado a nenhuma congregação.');
        }

        const { error } = await supabase
            .from('invitations')
            .delete()
            .eq('id', id)
            .eq('congregation_id', congregationId)
            .is('used_at', null);

        if (error) {
            throw new ServiceError(error.message, error.code);
        }
    },

    // --- Aceitar convite ---

    // Requer a RPC accept_invitation no PostgreSQL.
    async accept(token: string, fullName: string, phone?: string) {

        const cleanToken = token.trim();
        const cleanName = fullName.trim();
        const cleanPhone = phone?.trim() || null;

        if (!cleanToken) {
            throw new ServiceError('O código do convite é obrigatório.');
        }

        if (!cleanName) {
            throw new ServiceError('O nome completo é obrigatório.');
        }

        return unwrap(
            await supabase.rpc('accept_invitation', {
                p_token: cleanToken,
                p_full_name: cleanName,
                p_phone: cleanPhone,
            })
        );
    },
};
