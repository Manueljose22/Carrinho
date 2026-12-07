import type { Notice, NoticeCategory, NoticeInput } from './avisos-types';

export interface AvisosService {
  getInitialData(): Notice[];
  create(input: NoticeInput): Promise<Notice[]>;
  update(id: string, input: NoticeInput): Promise<Notice[]>;
  togglePinned(id: string): Promise<Notice[]>;
  toggleArchived(id: string): Promise<Notice[]>;
  acknowledge(id: string): Promise<Notice[]>;
}

const demoNotices: Notice[] = [];



class LocalAvisosService implements AvisosService {
  private notices = demoNotices.map((notice) => ({ ...notice }));

  getInitialData(): Notice[] {
    return this.notices.map((notice) => ({ ...notice }));
  }

  async create(input: NoticeInput): Promise<Notice[]> {
    const notice: Notice = {
      ...input,
      id: `notice-${Date.now()}`,
      archived: false,
      acknowledged: false,
      createdAt: new Date().toISOString(),
    };
    this.notices = [notice, ...this.notices];
    return this.getInitialData();
  }

  async update(id: string, input: NoticeInput): Promise<Notice[]> {
    this.notices = this.notices.map((notice) => notice.id === id ? { ...notice, ...input } : notice);
    return this.getInitialData();
  }

  async togglePinned(id: string): Promise<Notice[]> {
    this.notices = this.notices.map((notice) => notice.id === id ? { ...notice, pinned: !notice.pinned } : notice);
    return this.getInitialData();
  }

  async toggleArchived(id: string): Promise<Notice[]> {
    this.notices = this.notices.map((notice) => notice.id === id ? { ...notice, archived: !notice.archived } : notice);
    return this.getInitialData();
  }

  async acknowledge(id: string): Promise<Notice[]> {
    this.notices = this.notices.map((notice) => notice.id === id ? { ...notice, acknowledged: true } : notice);
    return this.getInitialData();
  }
}

export const avisosService: AvisosService = new LocalAvisosService();
