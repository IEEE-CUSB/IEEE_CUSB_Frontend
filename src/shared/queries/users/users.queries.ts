import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  apiClient,
  getApiErrorMessage,
  UPLOAD_TIMEOUT_MS,
} from '@/shared/config/api.config';
import { API_ENDPOINTS, QUERY_KEYS } from '@/shared/constants/apiConstants';
import type { User, ApiResponse, UserApplicationsData, UserApplicationsResponse } from '@/shared/types/auth.types';
import toast from 'react-hot-toast';

// ─── Response Shapes ───────────────────────────────────────────────────────────

interface CvUploadResponse {
  message: string;
  fileKey: string;
  fileUrl: string;
  fileName: string;
}

// ─── API helpers ───────────────────────────────────────────────────────────────

export const usersApi = {
  /**
   * POST /users/me/cv/upload — upload a PDF CV for the authenticated user
   */
  uploadCv: async (file: File): Promise<CvUploadResponse> => {
    const formData = new FormData();
    formData.append('cv', file);
    const response = await apiClient.post<CvUploadResponse>(
      API_ENDPOINTS.USERS.UPLOAD_CV,
      formData,
      { timeout: UPLOAD_TIMEOUT_MS }
    );
    return response.data;
  },

  /**
   * DELETE /users/me/cv — delete the authenticated user's CV
   */
  deleteCv: async (): Promise<User> => {
    const response = await apiClient.delete<ApiResponse<User>>(
      API_ENDPOINTS.USERS.DELETE_CV
    );
    return response.data.data;
  },

  viewMyCv: async (): Promise<void> => {
    const response = await apiClient.get<Blob>(API_ENDPOINTS.USERS.DOWNLOAD_CV, {
      responseType: 'blob',
    });
    const url = URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
    window.open(url, '_blank');
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  },

  downloadMyCv: async (fileName: string): Promise<void> => {
    const response = await apiClient.get<Blob>(API_ENDPOINTS.USERS.DOWNLOAD_CV, {
      responseType: 'blob',
    });
    const url = URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  /**
   * GET /users/me/applications
   */
  getMyApplications: async (): Promise<UserApplicationsData> => {
    const response = await apiClient.get<UserApplicationsResponse>(
      API_ENDPOINTS.USERS.GET_MY_APPLICATIONS
    );
    return response.data.data;
  },
};

// ─── Query Hooks ───────────────────────────────────────────────────────────────

/**
 * Hook to fetch current user's applications
 */
export const useGetUserApplications = () => {
  return useQuery({
    queryKey: QUERY_KEYS.USERS.MY_APPLICATIONS,
    queryFn: () => usersApi.getMyApplications(),
  });
};

// ─── Mutation Hooks ────────────────────────────────────────────────────────────

/**
 * Hook to upload a CV PDF for the current user.
 * On success it refreshes the current-user query so cv_url updates everywhere.
 */
export const useUploadCv = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => usersApi.uploadCv(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.AUTH.CURRENT_USER });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.USERS.ALL });
      toast.success('CV uploaded successfully!');
    },
    onError: (error: unknown) => {
      const message = getApiErrorMessage(error, 'Failed to upload CV.');
      toast.error(message);
    },
  });
};

/**
 * Hook to delete the current user's CV.
 */
export const useDeleteCv = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => usersApi.deleteCv(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.AUTH.CURRENT_USER });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.USERS.ALL });
      toast.success('CV deleted successfully.');
    },
    onError: (error: unknown) => {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? 'Failed to delete CV.';
      toast.error(message);
    },
  });
};
