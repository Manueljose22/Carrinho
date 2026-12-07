export type PublisherRole = 'Publicador' | 'Coordenador';

export type Publisher = {
  id: string;
  name: string;
  phone: string;
  role: PublisherRole;
  active: boolean;
};
