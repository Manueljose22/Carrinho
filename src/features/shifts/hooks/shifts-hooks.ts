import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { shiftsService } from '../../../services/shifts/shiftsService';

export const myShiftSignupsQueryKey = ['my-shift-signups'] as const;

export const shiftsQueryKey = ['shifts'] as const;

export function useShiftsRangeQuery(from: Date, to: Date) {
  return useQuery({
    queryKey: [...shiftsQueryKey, from.toISOString(), to.toISOString()],
    queryFn: () => shiftsService.listByRange(from, to),
    staleTime: 30_000,
  });
}

export function useShiftDetailsQuery(shiftId: string) {
  return useQuery({
    queryKey: ['shift', shiftId],
    queryFn: () => shiftsService.getById(shiftId),
    enabled: Boolean(shiftId),
    staleTime: 30_000,
  });
}

export function useMyShiftSignupsQuery() {
  return useQuery({
    queryKey: myShiftSignupsQueryKey,
    queryFn: () => shiftsService.listMySignups(),
    staleTime: 30_000,
  });
}

export function useSignupForShiftMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (shiftId: string) => shiftsService.signupForShift(shiftId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: myShiftSignupsQueryKey }),
        queryClient.invalidateQueries({ queryKey: ['shifts'] }),
        queryClient.invalidateQueries({ queryKey: ['shift'] }),
      ]);
    },
  });
}

export function useCancelShiftSignupMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (signupId: string) => shiftsService.cancelSignup(signupId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: myShiftSignupsQueryKey }),
        queryClient.invalidateQueries({ queryKey: ['shifts'] }),
        queryClient.invalidateQueries({ queryKey: ['shift'] }),
      ]);
    },
  });
}
