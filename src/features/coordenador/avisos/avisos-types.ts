export type NoticeCategory = 'Geral' | 'Alteração de escala' | 'Importante' | 'Urgente';

export type Notice = {
  id: string;
  title: string;
  category: NoticeCategory;
  message: string;
  pinned: boolean;
  archived: boolean;
  acknowledged: boolean;
  readConfirmations: { profileId: string; fullName: string; readAt: string }[];
  createdAt: string;
};

export type NoticeInput = Pick<Notice, 'title' | 'category' | 'message' | 'pinned'>;
