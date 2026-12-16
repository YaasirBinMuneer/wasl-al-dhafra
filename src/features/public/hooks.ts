import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { publicService } from '@/services';
import type { FarmQuery, ProductFilters, ProductSort } from '@/services/contracts/public';

export const publicKeys = {
  farms: (query?: FarmQuery) => ['public', 'farms', query ?? {}] as const,
  farm: (slug: string) => ['public', 'farm', slug] as const,
  products: (filters: ProductFilters, sort: ProductSort) => ['public', 'products', filters, sort] as const,
  product: (id: string) => ['public', 'product', id] as const,
  token: (token: string) => ['public', 'token', token] as const,
};

export const usePublicFarms = (query?: FarmQuery) =>
  useQuery({
    queryKey: publicKeys.farms(query),
    queryFn: () => publicService.listFarms(query),
    placeholderData: keepPreviousData,
  });

export const usePublicFarm = (slug: string) =>
  useQuery({ queryKey: publicKeys.farm(slug), queryFn: () => publicService.getFarmBySlug(slug), retry: false });

export const usePublicProducts = (filters: ProductFilters, sort: ProductSort) =>
  useQuery({
    queryKey: publicKeys.products(filters, sort),
    queryFn: () => publicService.listProducts(filters, sort),
    placeholderData: keepPreviousData,
  });

export const usePublicProduct = (id: string) =>
  useQuery({ queryKey: publicKeys.product(id), queryFn: () => publicService.getProductById(id), retry: false });

/** Opening a QR link is logged once per session; the result is cached so refocusing does not re-log it. */
export const useTokenResolution = (token: string) =>
  useQuery({
    queryKey: publicKeys.token(token),
    queryFn: () => publicService.resolveToken(token),
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    retry: false,
  });
