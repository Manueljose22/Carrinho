import { create } from 'zustand';
import type { ServiceLocation, ServiceLocationInput } from './locais-types';
import { locaisService } from './locais-service';

type LocationStore = {
  locations: ServiceLocation[];
  loading: boolean;
  loadLocations: () => Promise<void>;
  createLocation: (input: ServiceLocationInput) => Promise<void>;
  updateLocation: (id: string, input: ServiceLocationInput) => Promise<void>;
  toggleLocation: (id: string) => Promise<void>;
};

export const useLocationStore = create<LocationStore>((set, get) => ({
  locations: [],
  loading: false,

  loadLocations: async () => {
    if (get().loading) return;
    set({ loading: true });
    try {
      const locations = await locaisService.list();
      set({ locations });
    } finally {
      set({ loading: false });
    }
  },

  createLocation: async (input) => {
    const created = await locaisService.create(input);
    set((state) => ({ locations: [...state.locations, created] }));
  },

  updateLocation: async (id, input) => {
    const updated = await locaisService.update(id, input);
    set((state) => ({
      locations: state.locations.map((location) => location.id === id ? updated : location),
    }));
  },

  toggleLocation: async (id) => {
    const current = get().locations.find((location) => location.id === id);
    if (!current) return;

    const updated = await locaisService.setActive(id, !current.active);
    set((state) => ({
      locations: state.locations.map((location) => location.id === id ? updated : location),
    }));
  },
}));
