import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { locaisService } from './locais-service';
import type { ServiceLocation, ServiceLocationInput } from './locais-types';

export const locationQueryKey = ['service-points'] as const;

export function useLocationsQuery() {
  return useQuery({
    queryKey: locationQueryKey,
    queryFn: () => locaisService.list(),
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
}

export function useCreateLocationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ServiceLocationInput) => locaisService.create(input),
    onSuccess: (created) => {
      queryClient.setQueryData<ServiceLocation[]>(locationQueryKey, (current) =>
        current ? [...current, created].sort((a, b) => a.name.localeCompare(b.name, 'pt-AO')) : [created],
      );
    },
  });
}

export function useUpdateLocationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ServiceLocationInput }) => locaisService.update(id, input),
    onSuccess: (updated) => {
      queryClient.setQueryData<ServiceLocation[]>(locationQueryKey, (current) =>
        current?.map((location) => location.id === updated.id ? updated : location),
      );
    },
  });
}

export function useSetLocationActiveMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => locaisService.setActive(id, isActive),
    onSuccess: (updated) => {
      queryClient.setQueryData<ServiceLocation[]>(locationQueryKey, (current) =>
        current?.map((location) => location.id === updated.id ? updated : location),
      );
    },
  });
}
