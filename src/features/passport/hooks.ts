import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useIsCustomer } from '@/features/customer/hooks';
import { passportService } from '@/services';

// Under the ['customer'] prefix so following a farm, ordering or completing an order refreshes it.
export const passportKey = ['customer', 'passport'] as const;

export function usePassport() {
  const enabled = useIsCustomer();
  return useQuery({ queryKey: passportKey, queryFn: () => passportService.getPassport(), enabled, staleTime: 0 });
}

export function useMarkPassportSeen() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => passportService.markSeen(),
    // The book keeps its own copy of what to reveal, so refreshing does not replay animations.
    onSuccess: () => qc.invalidateQueries({ queryKey: ['customer'] }),
  });
}

export function useRedeemCode() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => passportService.redeemAttendanceCode(code),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['customer'] }),
  });
}
