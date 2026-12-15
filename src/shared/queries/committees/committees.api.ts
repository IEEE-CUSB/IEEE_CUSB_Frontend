import { apiClient } from '@/shared/config/api.config';
import { API_ENDPOINTS } from '@/shared/constants/apiConstants';
import type { Committee, CommitteeApiResponse, CommitteeCategory } from '@/shared/types/committees.types';

import { PaginationParams, BackendPaginatedResponse, PaginatedPayload } from '@/shared/types/auth.types';

export const committeeApi = {
  // ── Categories ──────────────────────────────────────────

  getCategories: async (params?: PaginationParams): Promise<PaginatedPayload<CommitteeCategory, 'categories'>> => {
    const defaultParams = { type: 'COMMITTEE' };
    const filteredParams = params
      ? Object.fromEntries(
          Object.entries({ ...defaultParams, ...params })
            .filter(([_, v]) => v !== undefined && v !== '')
            .map(([k, v]) => [k, String(v)])
        )
      : defaultParams;

    const response = await apiClient.get<
      BackendPaginatedResponse<CommitteeCategory, 'categories'>
    >(API_ENDPOINTS.COMMITTEE_CATEGORIES.GET_ALL, { params: filteredParams });
    return response.data.data;
  },

  // ── Committees ──────────────────────────────────────────

  getCommittees: async (params?: PaginationParams): Promise<PaginatedPayload<Committee, 'committees'>> => {
    const filteredParams = params
      ? Object.fromEntries(
          Object.entries(params)
            .filter(([_, v]) => v !== undefined && v !== '')
            .map(([k, v]) => [k, String(v)])
        )
      : undefined;

    const response = await apiClient.get<
      BackendPaginatedResponse<Committee, 'committees'>
    >(API_ENDPOINTS.COMMITTEES.GET_ALL, { params: filteredParams });
    return response.data.data;
  },

  getCommitteeById: async (id: string): Promise<Committee> => {
    const response = await apiClient.get<CommitteeApiResponse<Committee>>(
      API_ENDPOINTS.COMMITTEES.GET_ONE(id)
    );
    return response.data.data;
  },

  // ── Committee Members ───────────────────────────────────
};
