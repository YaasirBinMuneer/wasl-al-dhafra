import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { inventoryService, productService, qrService } from '@/services';
import type { MovementReason, ProductInput, ProductUpdate } from '@/services/contracts/catalog';

export const queryKeys = {
  products: ['products'] as const,
  movements: ['movements'] as const,
  tokens: (productId: string) => ['qr', productId] as const,
};

export const useProducts = () => useQuery({ queryKey: queryKeys.products, queryFn: () => productService.listMine() });

/** Any change to a product or its stock can affect both lists, so refresh both. */
function useRefreshCatalog() {
  const qc = useQueryClient();
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: queryKeys.products }),
      qc.invalidateQueries({ queryKey: queryKeys.movements }),
    ]);
}

export function useProductMutations() {
  const refresh = useRefreshCatalog();
  return {
    create: useMutation({ mutationFn: (input: ProductInput) => productService.create(input), onSuccess: refresh }),
    update: useMutation({
      mutationFn: (v: { id: string; input: ProductUpdate }) => productService.update(v.id, v.input),
      onSuccess: refresh,
    }),
    setArchived: useMutation({
      mutationFn: (v: { id: string; archived: boolean }) => productService.setArchived(v.id, v.archived),
      onSuccess: refresh,
    }),
    setAvailability: useMutation({
      mutationFn: (v: { id: string; isAvailable: boolean }) => productService.setAvailability(v.id, v.isAvailable),
      onSuccess: refresh,
    }),
  };
}

export const useTokens = (productId: string) =>
  useQuery({ queryKey: queryKeys.tokens(productId), queryFn: () => qrService.listTokens(productId) });

export function useTokenMutations(productId: string) {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: queryKeys.tokens(productId) });
  return {
    regenerate: useMutation({ mutationFn: () => qrService.regenerate(productId), onSuccess: refresh }),
    setStatus: useMutation({
      mutationFn: (v: { tokenId: string; status: 'active' | 'revoked' }) => qrService.setStatus(v.tokenId, v.status),
      onSuccess: refresh,
    }),
  };
}

export const useMovements = (productId?: string) =>
  useQuery({
    queryKey: [...queryKeys.movements, productId ?? 'all'],
    queryFn: () => inventoryService.listMovements(productId),
  });

export function useAdjustStock() {
  const refresh = useRefreshCatalog();
  return useMutation({
    mutationFn: (v: { productId: string; delta: number; reason: MovementReason; note?: string }) =>
      inventoryService.adjust(v.productId, v.delta, v.reason, v.note),
    onSuccess: refresh,
  });
}
