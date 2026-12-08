import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { shiftsService } from '../../../services/shifts/shiftsService';

export const myShiftSignupsQueryKey = ['my-shift-signups'] as const;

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
      ]);
    },
  });
}
