import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/AuthContext';
import {
  customerHomeService, customerOrderService, customerProfileService, followService,
} from '@/services';
import type { CreateOrderInput, CustomerProfileInput, ReorderInput } from '@/services/contracts/customer';

/** True only for a signed-in, active customer. Customer queries stay idle for everyone else. */
export function useIsCustomer() {
  const { user, status } = useAuth();
  return status === 'ready' && user?.role === 'customer' && user.status === 'active';
}

export const customerKeys = {
  follows: ['customer', 'follows'] as const,
  updates: ['customer', 'updates'] as const,
  orders: ['customer', 'orders'] as const,
  profile: ['customer', 'profile'] as const,
  home: ['customer', 'home'] as const,
  notifications: ['customer', 'notifications'] as const,
};

// ---------- Following ----------

export function useFollows() {
  const enabled = useIsCustomer();
  return useQuery({ queryKey: customerKeys.follows, queryFn: () => followService.listMine(), enabled, staleTime: 0 });
}

export const useFollowUpdates = () => {
  const enabled = useIsCustomer();
  return useQuery({ queryKey: customerKeys.updates, queryFn: () => followService.listUpdates(), enabled, staleTime: 0 });
};

/** Follow state touches the follow list, the home page, notifications and the passport count. */
function useRefreshCustomer() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ['customer'] });
}

export function useToggleFollow() {
  const refresh = useRefreshCustomer();
  return useMutation({
    mutationFn: (v: { farmId: string; follow: boolean }) =>
      v.follow ? followService.follow(v.farmId) : followService.unfollow(v.farmId),
    onSettled: refresh,
  });
}

export function useSetFarmNotify() {
  const refresh = useRefreshCustomer();
  return useMutation({
    mutationFn: (v: { farmId: string; notify: boolean }) => followService.setNotify(v.farmId, v.notify),
    onSettled: refresh,
  });
}

// ---------- Orders ----------

export function useCustomerOrders() {
  const enabled = useIsCustomer();
  return useQuery({ queryKey: customerKeys.orders, queryFn: () => customerOrderService.listMine(), enabled, staleTime: 0 });
}

export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateOrderInput) => customerOrderService.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['customer'] }),
    // Stock may have changed under the customer: refresh what the public pages show.
    onError: () => qc.invalidateQueries({ queryKey: ['public'] }),
  });
}

export function useCancelOrder() {
  const refresh = useRefreshCustomer();
  return useMutation({ mutationFn: (id: string) => customerOrderService.cancel(id), onSettled: refresh });
}

export function useReorder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: string; input?: ReorderInput }) => customerOrderService.reorder(v.id, v.input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['customer'] }),
  });
}

// ---------- Profile ----------

export function useProfile() {
  const enabled = useIsCustomer();
  return useQuery({ queryKey: customerKeys.profile, queryFn: () => customerProfileService.getMine(), enabled });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  const { refreshUser } = useAuth();
  return useMutation({
    mutationFn: (input: CustomerProfileInput) => customerProfileService.updateMine(input),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['customer'] });
      await refreshUser(); // the header shows the updated name
    },
  });
}

// ---------- Home and notifications ----------

export function useCustomerHome() {
  const enabled = useIsCustomer();
  return useQuery({ queryKey: customerKeys.home, queryFn: () => customerHomeService.getHome(), enabled, staleTime: 0 });
}

export function useNotifications() {
  const enabled = useIsCustomer();
  return useQuery({
    queryKey: customerKeys.notifications,
    queryFn: () => customerHomeService.listNotifications(),
    enabled,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}

export function useMarkNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => customerHomeService.markNotificationsRead(),
    onSuccess: () => qc.invalidateQueries({ queryKey: customerKeys.notifications }),
  });
}

/** Remembers a product page the signed-in customer opened (for "recently viewed"). */
export function useRecordProductView(productId: string | undefined) {
  const isCustomer = useIsCustomer();
  useEffect(() => {
    if (isCustomer && productId) void customerHomeService.recordProductView(productId).catch(() => undefined);
  }, [isCustomer, productId]);
}
