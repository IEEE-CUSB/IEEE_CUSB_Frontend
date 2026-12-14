import { apiClient } from '@/shared/config/api.config';
import { API_ENDPOINTS } from '@/shared/constants/apiConstants';
import type { Award } from '@/shared/types/award.types';

import { PaginationParams, BackendPaginatedResponse, PaginatedPayload } from '@/shared/types/auth.types';

interface AwardApiResponse<T> {
  data: T;
  count: number;
  message: string;
}

/**
 * Awards API Service
 */
export const awardsApi = {
  /**
   * Get all awards ordered by title (ascending)
   */
  getAwards: async (params?: PaginationParams): Promise<PaginatedPayload<Award, 'awards'>> => {
    const filteredParams = params
      ? Object.fromEntries(
          Object.entries(params)
            .filter(([_, v]) => v !== undefined && v !== '')
            .map(([k, v]) => [k, String(v)])
        )
      : undefined;

    const response = await apiClient.get<BackendPaginatedResponse<Award, 'awards'>>(
      API_ENDPOINTS.AWARDS.GET_ALL,
      { params: filteredParams }
    );
    return response.data.data;
  },

  /**
   * Get a single award by ID
   */
  getAwardById: async (id: string): Promise<Award> => {
    const response = await apiClient.get<AwardApiResponse<Award>>(
      API_ENDPOINTS.AWARDS.GET_ONE(id)
    );
    return response.data.data;
  },
};

