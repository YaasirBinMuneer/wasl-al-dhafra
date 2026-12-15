import { useQuery } from '@tanstack/react-query';
import { farmService } from '@/services';

export const useMyFarm = () => useQuery({ queryKey: ['farm', 'mine'], queryFn: () => farmService.getMine() });
