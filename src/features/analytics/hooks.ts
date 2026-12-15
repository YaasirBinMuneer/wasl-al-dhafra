import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/services';

export const useOverview = () => useQuery({ queryKey: ['overview'], queryFn: () => analyticsService.getOverview(), staleTime: 0 });
export const useAnalytics = () => useQuery({ queryKey: ['analytics'], queryFn: () => analyticsService.getAnalytics(), staleTime: 0 });
