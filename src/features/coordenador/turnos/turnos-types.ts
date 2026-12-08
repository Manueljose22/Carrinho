export type ShiftSignup = {
  id: string;
  profileId: string;
  name: string;
};

export type Shift = {
  id: string;
  date: string;
  start: string;
  end: string;
  placeId: string | null;
  place: string;
  publishers: string[];
  signups: ShiftSignup[];
  capacity: 2 | 3;
  instructions: string;
  cancelled: boolean;
};

export type ShiftInput = Omit<Shift, 'id' | 'publishers' | 'signups' | 'cancelled'> & {
  id?: string;
  publishers?: string[];
  cancelled?: boolean;
};
