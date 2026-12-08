import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { publicadoresService } from '../publicadores-service';
import type { Publisher, PublisherRole } from '../publicadores-types';

export const publishersQueryKey = ['congregation-publishers'] as const;

export function usePublishersQuery() {
  return useQuery({
    queryKey: publishersQueryKey,
    queryFn: () => publicadoresService.list(),
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
}

export function useUpdatePublisherRoleMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: PublisherRole }) =>
      publicadoresService.updateRole(id, role),
    onSuccess: (updated) => {
      queryClient.setQueryData<Publisher[]>(publishersQueryKey, (current) =>
        current?.map((publisher) => publisher.id === updated.id ? updated : publisher),
      );
      void queryClient.invalidateQueries({ queryKey: publishersQueryKey });
    },
  });
}

export function useSetPublisherActiveMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      publicadoresService.setActive(id, active),
    onSuccess: (updated) => {
      queryClient.setQueryData<Publisher[]>(publishersQueryKey, (current) =>
        current?.map((publisher) => publisher.id === updated.id ? updated : publisher),
      );
      void queryClient.invalidateQueries({ queryKey: publishersQueryKey });
    },
  });
}
