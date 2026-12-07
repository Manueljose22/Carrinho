import type { ServiceLocation, ServiceLocationInput } from './locais-types';

export interface LocaisService {
  getInitialData(): ServiceLocation[];
  create(input: ServiceLocationInput): Promise<ServiceLocation[]>;
  update(id: string, input: ServiceLocationInput): Promise<ServiceLocation[]>;
  toggleActive(id: string): Promise<ServiceLocation[]>;
}

const demoLocations: ServiceLocation[] = [
  {
    id: 'location-1',
    name: 'Praça da Independência',
    address: 'Av. Deolinda Rodrigues',
    pickup: 'Salão do Reino da Maianga',
    instructions: '',
    active: true,
  },
  {
    id: 'location-2',
    name: 'Largo do Kinaxixi',
    address: 'Entrada norte do jardim',
    pickup: 'Salão do Reino da Maianga',
    instructions: '',
    active: true,
  },
  {
    id: 'location-3',
    name: 'Largo 1.º de Maio',
    address: 'Passeio central',
    pickup: 'Salão do Reino da Maianga',
    instructions: '',
    active: false,
  },
];

class LocalLocaisService implements LocaisService {
  private locations = demoLocations.map((location) => ({ ...location }));

  getInitialData() {
    return this.locations.map((location) => ({ ...location }));
  }

  async create(input: ServiceLocationInput) {
    const location: ServiceLocation = {
      ...input,
      id: `location-${Date.now()}`,
    };
    this.locations = [...this.locations, location];
    return this.getInitialData();
  }

  async update(id: string, input: ServiceLocationInput) {
    this.locations = this.locations.map((location) =>
      location.id === id ? { ...location, ...input, id } : location
    );
    return this.getInitialData();
  }

  async toggleActive(id: string) {
    this.locations = this.locations.map((location) =>
      location.id === id ? { ...location, active: !location.active } : location
    );
    return this.getInitialData();
  }
}

export const locaisService: LocaisService = new LocalLocaisService();
