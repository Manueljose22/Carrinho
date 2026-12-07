import type { Notice, NoticeCategory, NoticeInput } from './avisos-types';

export interface AvisosService {
  getInitialData(): Notice[];
  create(input: NoticeInput): Promise<Notice[]>;
  update(id: string, input: NoticeInput): Promise<Notice[]>;
  togglePinned(id: string): Promise<Notice[]>;
  toggleArchived(id: string): Promise<Notice[]>;
  acknowledge(id: string): Promise<Notice[]>;
}

const demoNotices: Notice[] = [
  {
    id: 'notice-urgent-1',
    title: 'Cancelamento temporário no Largo 1.º de Maio',
    category: 'Urgente',
    message: 'Os turnos da tarde de hoje estão cancelados devido a evento municipal. Por favor, confirme que leu este aviso.',
    pinned: true,
    archived: false,
    acknowledged: false,
    createdAt: '2026-12-06T07:30:00.000Z',
  },
  {
    id: 'notice-schedule-1',
    title: 'Obras junto ao Largo do Kinaxixi',
    category: 'Alteração de escala',
    message: 'Durante esta semana, o carrinho deverá ser posicionado na entrada norte da praça, junto ao jardim.',
    pinned: true,
    archived: false,
    acknowledged: true,
    createdAt: '2026-12-06T06:30:00.000Z',
  },
  {
    id: 'notice-important-1',
    title: 'Novas publicações para Dezembro',
    category: 'Importante',
    message: 'Já estão disponíveis os novos exemplares na estante da sala de apoio do Salão do Reino.',
    pinned: false,
    archived: false,
    acknowledged: true,
    createdAt: '2026-12-03T09:00:00.000Z',
  },
  {
    id: 'notice-general-1',
    title: 'Manutenção dos carrinhos',
    category: 'Geral',
    message: 'Caso note alguma roda presa ou capa danificada, informe o coordenador ao devolver o carrinho.',
    pinned: false,
    archived: false,
    acknowledged: true,
    createdAt: '2026-11-29T09:00:00.000Z',
  },
];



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
