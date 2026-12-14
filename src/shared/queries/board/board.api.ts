import { apiClient } from '@/shared/config/api.config';
import { API_ENDPOINTS } from '@/shared/constants/apiConstants';
import type { BoardMember } from '@/shared/types/committees.types';

import { PaginationParams, BackendPaginatedResponse, PaginatedPayload } from '@/shared/types/auth.types';

export const boardApi = {
  getBoard: async (params?: PaginationParams): Promise<PaginatedPayload<BoardMember, 'members'>> => {
    const filteredParams = params
      ? Object.fromEntries(
          Object.entries(params)
            .filter(([_, v]) => v !== undefined && v !== '')
            .map(([k, v]) => [k, String(v)])
        )
      : undefined;

    const response = await apiClient.get<
      BackendPaginatedResponse<BoardMember, 'members'>
    >(API_ENDPOINTS.BOARD.GET_ALL, { params: filteredParams });
    return response.data.data;
  },

  getOfficers: async (): Promise<{ board: BoardMember[]; leaders: any[] }> => {
    const response = await apiClient.get<{ data: { board: BoardMember[]; leaders: any[] } }>(
      API_ENDPOINTS.BOARD.GET_OFFICERS
    );
    return response.data.data;
  },
};
