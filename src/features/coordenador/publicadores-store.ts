import { create } from 'zustand';

export type PublisherRole = 'Publicador' | 'Coordenador';

export type Publisher = {
  id: string;
  name: string;
  phone: string;
  role: PublisherRole;
  active: boolean;
};

type PublisherStore = {
  publishers: Publisher[];
  updateRole: (id: string, role: PublisherRole) => void;
  toggleActive: (id: string) => void;
};

const demoPublishers: Publisher[] = [
  { id: 'publisher-1', name: 'Mateus Domingos', phone: '+244 923 000 101', role: 'Coordenador', active: true },
  { id: 'publisher-2', name: 'Ana Paula', phone: '+244 923 000 102', role: 'Publicador', active: true },
  { id: 'publisher-3', name: 'João Baptista', phone: '+244 923 000 103', role: 'Publicador', active: true },
  { id: 'publisher-4', name: 'Maria Fernandes', phone: '+244 923 000 104', role: 'Publicador', active: true },
  { id: 'publisher-5', name: 'Pedro Manuel', phone: '+244 923 000 105', role: 'Publicador', active: false },
  { id: 'publisher-6', name: 'Carla Domingos', phone: '+244 923 000 106', role: 'Publicador', active: true },
];

export const usePublisherStore = create<PublisherStore>((set) => ({
  publishers: demoPublishers,
  updateRole: (id, role) => set((state) => ({
    publishers: state.publishers.map((publisher) => publisher.id === id ? { ...publisher, role } : publisher),
  })),
  toggleActive: (id) => set((state) => ({
    publishers: state.publishers.map((publisher) => publisher.id === id ? { ...publisher, active: !publisher.active } : publisher),
  })),
}));
