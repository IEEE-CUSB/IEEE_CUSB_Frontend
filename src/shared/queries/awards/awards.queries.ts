import { useQuery } from '@tanstack/react-query';
import { awardsApi } from './awards.api';
import { QUERY_KEYS } from '@/shared/constants/apiConstants';

import { PaginationParams } from '@/shared/types/auth.types';

/**
 * Hook to get all awards
 */
export const useAwards = (params?: PaginationParams) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.AWARDS.ALL, params],
    queryFn: () => awardsApi.getAwards(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Hook to get a single award by ID
 */
export const useAward = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: QUERY_KEYS.AWARDS.ONE(id),
    queryFn: () => awardsApi.getAwardById(id),
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000,
  });
};

// ─── Award Image Hooks ──────────────────────────────────────────────────────

