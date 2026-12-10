import { supabase } from "@/src/lib/supabase";
import { getMyContext, getUserId, Insert, ServiceError, unwrap, Update } from "../shared/ServiceError";



// !created_by evita ambiguidade com announcement_reads → profiles
const SELECT = `
  *,
  author:profiles!created_by(full_name),
  reads:announcement_reads(
    read_at,
    profile_id,
    reader:profiles!announcement_reads_profile_id_fkey(full_name, role)
  )
`;

type NewAnnouncement = Pick<Insert<'announcements'>,'title' | 'content' | 'type' | 'is_pinned' | 'expires_at'>;

export const announcementsService = {
  // --- Avisos visíveis ---

  async listVisible() {
    const { congregationId, profileId } = await getMyContext();

    if (!congregationId) {
      throw new ServiceError('Não estás associado a nenhuma congregação.');
    }

    const now = new Date().toISOString();

    const rows = unwrap(
      await supabase
        .from('announcements')
        .select(SELECT)
        .eq('congregation_id', congregationId)
        .eq('is_archived', false)
        .not('published_at', 'is', null)
        .lte('published_at', now)
        .or(`expires_at.is.null,expires_at.gt.${now}`)
        .order('is_pinned', { ascending: false })
        .order('published_at', { ascending: false })
    );

    return rows.map((announcement) => ({
      ...announcement,
      isRead: announcement.reads.some((read: { profile_id: string }) => read.profile_id === profileId),
    }));
  },

  async unreadCount() {
    const list = await announcementsService.listVisible();

    return list.filter((announcement) => !announcement.isRead).length;
  },

  async markAsRead(announcementId: string) {
    const profileId = await getUserId();

    const { error } = await supabase
      .from('announcement_reads')
      .upsert(
        {
          announcement_id: announcementId,
          profile_id: profileId,
        },
        { onConflict: 'announcement_id,profile_id', ignoreDuplicates: true }
      );

    if (error) {
      throw new ServiceError(error.message, error.code);
    }
  },

  // --- Coordenadores ---

  async listAll() {
    const { congregationId, role } = await getMyContext();

    if (role !== 'coordinator') {
      throw new ServiceError('Apenas coordenadores podem consultar todos os avisos.');
    }

    if (!congregationId) {
      throw new ServiceError('Não estás associado a nenhuma congregação.');
    }

    return unwrap(
      await supabase
        .from('announcements')
        .select(SELECT)
        .eq('congregation_id', congregationId)
        .order('created_at', { ascending: false })
    );
  },

  async create(
    input: NewAnnouncement,
    { publishNow = true } = {}
  ) {
    const { congregationId, profileId, role } = await getMyContext();

    if (role !== 'coordinator') {
      throw new ServiceError('Apenas coordenadores podem criar avisos.');
    }

    if (!congregationId) {
      throw new ServiceError('Não estás associado a nenhuma congregação.');
    }

    return unwrap(
      await supabase
        .from('announcements')
        .insert({
          ...input,
          congregation_id: congregationId,
          created_by: profileId,
          published_at: publishNow ? new Date().toISOString() : null,
        })
        .select()
        .single()
    );
  },

  async update(id: string, changes: Omit<Update<'announcements'>,'id' | 'congregation_id' | 'created_by'>) {
    
    const { congregationId, role } = await getMyContext();

    if (role !== 'coordinator') {
      throw new ServiceError('Apenas coordenadores podem actualizar avisos.');
    }

    if (!congregationId) {
      throw new ServiceError('Não estás associado a nenhuma congregação.');
    }

    return unwrap(
      await supabase
        .from('announcements')
        .update(changes)
        .eq('id', id)
        .eq('congregation_id', congregationId)
        .select()
        .single()
    );
  },

  async publish(id: string) {
    return announcementsService.update(id, {
      published_at: new Date().toISOString(),
    });
  },

  async archive(id: string) {
    return announcementsService.update(id, {
      is_archived: true,
    });
  },
};
