import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { eventService } from '@/services';
import type { EventFilters, RegistrationInput } from '@/services/contracts/events';

export const eventKeys = {
  list: (filters: EventFilters) => ['events', 'list', filters] as const,
  one: (id: string) => ['events', 'one', id] as const,
  announcements: ['events', 'announcements'] as const,
};

// staleTime 0: saved/registration state belongs to the viewer and must always be current.
export const useEvents = (filters: EventFilters) =>
  useQuery({
    queryKey: eventKeys.list(filters),
    queryFn: () => eventService.list(filters),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });

export const useEvent = (id: string) =>
  useQuery({ queryKey: eventKeys.one(id), queryFn: () => eventService.getById(id), retry: false, staleTime: 0 });

export const useAnnouncements = () =>
  useQuery({ queryKey: eventKeys.announcements, queryFn: () => eventService.listAnnouncements() });

/** Saving or registering changes what lists, the detail page and the customer home show. */
function useRefreshEvents() {
  const qc = useQueryClient();
  return () => Promise.all([qc.invalidateQueries({ queryKey: ['events'] }), qc.invalidateQueries({ queryKey: ['customer'] })]);
}

export function useSaveEvent() {
  const refresh = useRefreshEvents();
  return useMutation({
    mutationFn: (v: { id: string; saved: boolean }) => eventService.setSaved(v.id, v.saved),
    onSettled: refresh,
  });
}

export function useRegisterForEvent() {
  const refresh = useRefreshEvents();
  return useMutation({
    mutationFn: (v: { id: string; input: RegistrationInput }) => eventService.register(v.id, v.input),
    onSettled: refresh,
  });
}

export function useCancelRegistration() {
  const refresh = useRefreshEvents();
  return useMutation({ mutationFn: (id: string) => eventService.cancelRegistration(id), onSettled: refresh });
}
