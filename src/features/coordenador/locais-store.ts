import { create } from 'zustand';
import type { ServiceLocation, ServiceLocationInput } from './locais-types';
import { locaisService } from './locais-service';

type LocationStore = {
  locations: ServiceLocation[];
  createLocation: (input: ServiceLocationInput) => void;
  updateLocation: (id: string, input: ServiceLocationInput) => void;
  toggleLocation: (id: string) => void;
};

export const useLocationStore = create<LocationStore>((set) => ({
  locations: locaisService.getInitialData(),

  createLocation: (input) => {
    void locaisService.create(input).then((locations) => set({ locations }));
  },

  updateLocation: (id, input) => {
    void locaisService.update(id, input).then((locations) => set({ locations }));
  },

  toggleLocation: (id) => {
    void locaisService.toggleActive(id).then((locations) => set({ locations }));
  },
}));
