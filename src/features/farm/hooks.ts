import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { farmService } from '@/services';
import type { FarmInput, FarmUpdateInput } from '@/services/contracts/catalog';

export const farmKeys = { farm: ['farm', 'mine'] as const, updates: ['farm', 'updates'] as const };

export const useMyFarm = () => useQuery({ queryKey: farmKeys.farm, queryFn: () => farmService.getMine() });

export function useSaveFarm() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: FarmInput) => farmService.updateMine(input),
    onSuccess: (farm) => qc.setQueryData(farmKeys.farm, farm),
  });
}

export const useFarmUpdates = () => useQuery({ queryKey: farmKeys.updates, queryFn: () => farmService.listUpdates() });

export function useFarmUpdateMutations() {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: farmKeys.updates });
  return {
    create: useMutation({ mutationFn: (input: FarmUpdateInput) => farmService.createUpdate(input), onSuccess: refresh }),
    remove: useMutation({ mutationFn: (id: string) => farmService.deleteUpdate(id), onSuccess: refresh }),
  };
}
