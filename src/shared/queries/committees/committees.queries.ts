import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/shared/constants/apiConstants';
import { committeeApi } from './committees.api';

// ── Categories ──────────────────────────────────────────────

export const useCategories = (params?: PaginationParams) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.COMMITTEE_CATEGORIES.ALL, params],
    queryFn: () => committeeApi.getCategories(params),
    staleTime: 5 * 60 * 1000,
  });
};

// ── Committees ──────────────────────────────────────────────

import { PaginationParams } from '@/shared/types/auth.types';

export const useCommittees = (params?: PaginationParams) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.COMMITTEES.ALL, params],
    queryFn: () => committeeApi.getCommittees(params),
    staleTime: 5 * 60 * 1000,
  });
};

/**
 * get a committee by id
 */
export const useCommittee = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: QUERY_KEYS.COMMITTEES.ONE(id),
    queryFn: () => committeeApi.getCommitteeById(id),
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000,
  });
};

// ── Committee Members ───────────────────────────────────────

