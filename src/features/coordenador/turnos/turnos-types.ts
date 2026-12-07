export type Shift = {
  id: string;
  date: string;
  start: string;
  end: string;
  placeId: string | null;
  place: string;
  publishers: string[];
  capacity: 2 | 3;
  instructions: string;
  cancelled: boolean;
};

export type ShiftInput = Omit<Shift, 'id' | 'publishers' | 'cancelled'> & {
  id?: string;
  publishers?: string[];
  cancelled?: boolean;
};
