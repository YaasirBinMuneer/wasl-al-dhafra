import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { customerService, orderService } from '@/services';
import type { OrderStatus } from '@/services/contracts/orders';

export const useOrders = () => useQuery({ queryKey: ['orders'], queryFn: () => orderService.listMine(), staleTime: 0 });
export const useCustomers = () => useQuery({ queryKey: ['customers'], queryFn: () => customerService.listMine(), staleTime: 0 });

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: string; status: OrderStatus; reason?: string }) => orderService.updateStatus(v.id, v.status, v.reason),
    // An order change can touch stock, customers, overview and analytics, so refresh everything.
    onSuccess: () => qc.invalidateQueries(),
  });
}
