import { create } from 'zustand';

export type ServiceLocation = {
  id: string;
  name: string;
  address: string;
  pickup: string;
  instructions: string;
  active: boolean;
};

type LocationInput = Omit<ServiceLocation, 'id'> & { id?: string };

type LocationStore = {
  locations: ServiceLocation[];
  createLocation: (input: Omit<LocationInput, 'id'>) => void;
  updateLocation: (id: string, input: Omit<LocationInput, 'id'>) => void;
  toggleLocation: (id: string) => void;
};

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

export const useLocationStore = create<LocationStore>((set) => ({
  locations: demoLocations,
  createLocation: (input) => set((state) => ({
    locations: [...state.locations, { ...input, id: `location-${Date.now()}` }],
  })),
  updateLocation: (id, input) => set((state) => ({
    locations: state.locations.map((location) => location.id === id ? { ...location, ...input, id } : location),
  })),
  toggleLocation: (id) => set((state) => ({
    locations: state.locations.map((location) => location.id === id ? { ...location, active: !location.active } : location),
  })),
}));
