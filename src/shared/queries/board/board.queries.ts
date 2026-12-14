import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/shared/constants/apiConstants';
import { boardApi } from './board.api';

import { PaginationParams } from '@/shared/types/auth.types';

export const useBoard = (params?: PaginationParams) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.BOARD.ALL, params],
    queryFn: () => boardApi.getBoard(params),
    staleTime: 5 * 60 * 1000,
  });
};

export const useOfficers = () => {
  return useQuery({
    queryKey: [...QUERY_KEYS.BOARD.ALL, 'officers'],
    queryFn: () => boardApi.getOfficers(),
    staleTime: 5 * 60 * 1000,
  });
};

