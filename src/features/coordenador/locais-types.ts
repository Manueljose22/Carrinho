export type ServiceLocation = {
  id: string;
  name: string;
  address: string;
  pickup: string;
  instructions: string;
  active: boolean;
};

export type ServiceLocationInput = Omit<ServiceLocation, 'id'>;
