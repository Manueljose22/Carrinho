import type { Notice, NoticeCategory, NoticeInput } from './avisos-types';
import { announcementsService } from '../../../services/announcements/announcementsService';
import { getMyContext } from '../../../services/shared/ServiceError';

type AnnouncementRow = Awaited<ReturnType<typeof announcementsService.listAll>>[number];

function categoryFromType(type: string): NoticeCategory {
  const allowed: NoticeCategory[] = ['Geral', 'Alteração de escala', 'Importante', 'Urgente'];
  return allowed.includes(type as NoticeCategory) ? type as NoticeCategory : 'Geral';
}

function toNotice(row: AnnouncementRow, acknowledged = false): Notice {
  return {
    id: row.id,
    title: row.title,
    category: categoryFromType(row.type),
    message: row.content,
    pinned: row.is_pinned,
    archived: row.is_archived,
    acknowledged,
    readConfirmations: Array.isArray(row.reads) ? row.reads.map((read) => ({
      profileId: read.profile_id,
      fullName: read.reader?.full_name ?? 'Publicador',
      readAt: read.read_at,
    })) : [],
    createdAt: row.created_at,
  };
}

export interface AvisosService {
  getInitialData(): Notice[];
  list(coordinator: boolean): Promise<Notice[]>;
  create(input: NoticeInput): Promise<Notice[]>;
  update(id: string, input: NoticeInput): Promise<Notice[]>;
  togglePinned(id: string): Promise<Notice[]>;
  toggleArchived(id: string): Promise<Notice[]>;
  acknowledge(id: string): Promise<Notice[]>;
}

export const avisosService: AvisosService = {
  getInitialData: () => [],
  async list(coordinator) {
    if (coordinator) {
      const rows = await announcementsService.listAll();
      return rows.map((row) => toNotice(row, Array.isArray(row.reads) && row.reads.length > 0));
    }
    const rows = await announcementsService.listVisible();
    return rows.map((row) => toNotice(row, row.isRead));
  },
  async create(input) {
    await announcementsService.create({
      title: input.title.trim(),
      content: input.message.trim(),
      type: input.category,
      is_pinned: input.pinned,
      expires_at: null,
    });
    return avisosService.list(true);
  },
  async update(id, input) {
    await announcementsService.update(id, {
      title: input.title.trim(),
      content: input.message.trim(),
      type: input.category,
      is_pinned: input.pinned,
    });
    return avisosService.list(true);
  },
  async togglePinned(id) {
    const current = (await avisosService.list(true)).find((notice) => notice.id === id);
    if (!current) throw new Error('Aviso não encontrado.');
    await announcementsService.update(id, { is_pinned: !current.pinned });
    return avisosService.list(true);
  },
  async toggleArchived(id) {
    const current = (await avisosService.list(true)).find((notice) => notice.id === id);
    if (!current) throw new Error('Aviso não encontrado.');
    await announcementsService.update(id, { is_archived: !current.archived });
    return avisosService.list(true);
  },
  async acknowledge(id) {
    await announcementsService.markAsRead(id);
    return avisosService.list(false);
  },
};
