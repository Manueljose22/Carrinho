export type ServiceLocation = {
  id: string;
  name: string;
  address: string;
  pickup: string;
  instructions: string;
  active: boolean;
  latitude: number | null;
  longitude: number | null;
};

export type ServiceLocationInput = Omit<ServiceLocation, 'id' | 'latitude' | 'longitude'>;
