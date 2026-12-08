import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { convitesService } from '../convites-service';
import type { PublisherInvite } from '../convites-types';

export const invitationsQueryKey = ['congregation-invitations'] as const;

export function useInvitationsQuery() {
  return useQuery({
    queryKey: invitationsQueryKey,
    queryFn: () => convitesService.list(),
    staleTime: 60_000,
    gcTime: 30 * 60_000,
  });
}

export function useCreateInvitationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => convitesService.create(),
    onSuccess: (created) => {
      queryClient.setQueryData<PublisherInvite[]>(invitationsQueryKey, (current) =>
        current ? [created, ...current] : [created],
      );
      void queryClient.invalidateQueries({ queryKey: invitationsQueryKey });
    },
  });
}

export function useRevokeInvitationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => convitesService.cancel(id),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: invitationsQueryKey }),
  });
}
