import type { Publisher, PublisherRole } from './publicadores-types';

export interface PublicadoresService {
  getInitialData(): Publisher[];
  updateRole(id: string, role: PublisherRole): Promise<Publisher[]>;
  toggleActive(id: string): Promise<Publisher[]>;
}

const initialPublishers: Publisher[] = [
  { id: 'publisher-1', name: 'Mateus Domingos', phone: '+244 923 000 101', role: 'Coordenador', active: true },
  { id: 'publisher-2', name: 'Ana Paula', phone: '+244 923 000 102', role: 'Publicador', active: true },
  { id: 'publisher-3', name: 'João Baptista', phone: '+244 923 000 103', role: 'Publicador', active: true },
  { id: 'publisher-4', name: 'Maria Fernandes', phone: '+244 923 000 104', role: 'Publicador', active: true },
  { id: 'publisher-5', name: 'Pedro Manuel', phone: '+244 923 000 105', role: 'Publicador', active: false },
  { id: 'publisher-6', name: 'Carla Domingos', phone: '+244 923 000 106', role: 'Publicador', active: true },
];

class LocalPublicadoresService implements PublicadoresService {
  private publishers = initialPublishers.map((publisher) => ({ ...publisher }));

  getInitialData(): Publisher[] {
    return this.publishers.map((publisher) => ({ ...publisher }));
  }

  async updateRole(id: string, role: PublisherRole): Promise<Publisher[]> {
    this.publishers = this.publishers.map((publisher) =>
      publisher.id === id ? { ...publisher, role } : publisher,
    );
    return this.getInitialData();
  }

  async toggleActive(id: string): Promise<Publisher[]> {
    this.publishers = this.publishers.map((publisher) =>
      publisher.id === id ? { ...publisher, active: !publisher.active } : publisher,
    );
    return this.getInitialData();
  }
}

export const publicadoresService: PublicadoresService = new LocalPublicadoresService();
