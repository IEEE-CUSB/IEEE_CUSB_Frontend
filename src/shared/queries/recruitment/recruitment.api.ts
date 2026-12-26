import { apiClient, UPLOAD_TIMEOUT_MS } from '@/shared/config/api.config';
import { downloadExcel } from '@/shared/utils/downloadExcel';
import { API_ENDPOINTS } from '@/shared/constants/apiConstants';
import type { Vacancy, Application, ApplyToVacancyRequest, ApiResponse, Society } from '@/shared/types/recruitment.types';
import { PaginationParams } from '@/shared/types/auth.types';

export interface GetVacanciesParams extends PaginationParams {
  category_id?: string;
  society?: Society;
}

export const getVacancies = async (
  params?: GetVacanciesParams
): Promise<Vacancy[]> => {
  const filteredParams = params
    ? Object.fromEntries(
        Object.entries(params)
          .filter(([, v]) => v !== undefined && v !== '')
          .map(([k, v]) => [k, String(v)])
      )
    : undefined;

  const response = await apiClient.get<ApiResponse<Vacancy[]>>(
    API_ENDPOINTS.RECRUITMENT.GET_VACANCIES,
    { params: filteredParams }
  );
  return response.data.data;
};

export const applyToVacancy = async (
  vacancyId: string,
  data: ApplyToVacancyRequest
): Promise<Application> => {
  const response = await apiClient.post<ApiResponse<Application>>(
    API_ENDPOINTS.RECRUITMENT.APPLY(vacancyId),
    data
  );
  return response.data.data;
};

export const revokeApplication = async (id: string): Promise<void> => {
  await apiClient.delete(API_ENDPOINTS.RECRUITMENT.REVOKE_APPLICATION(id));
};

export const uploadApplicationFile = async (
  file: File
): Promise<{ url: string; public_id: string }> => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await apiClient.post<
    ApiResponse<{ url: string; public_id: string }>
  >(
    '/recruitment/applications/upload',
    formData,
    { timeout: UPLOAD_TIMEOUT_MS }
  );
  return response.data.data;
};

export const uploadGuestCv = async (
  file: File
): Promise<{ url: string; public_id: string }> => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await apiClient.post<
    ApiResponse<{ url: string; public_id: string }>
  >(
    '/recruitment/applications/upload-cv',
    formData,
    { timeout: UPLOAD_TIMEOUT_MS }
  );
  return response.data.data;
};

export const getVacancyById = async (id: string): Promise<Vacancy> => {
  const response = await apiClient.get<ApiResponse<Vacancy>>(
    `/recruitment/vacancies/${id}`
  );
  return response.data.data;
};

export const getSharedApplications = async (token: string) => {
  const response = await apiClient.get<ApiResponse<any>>(`/recruitment/shared-applications/${token}`);
  return response.data.data;
};

export const getSharedApplicationCv = async (token: string, applicationId: string): Promise<Blob> => {
  const response = await apiClient.get<Blob>(`/recruitment/shared-applications/${token}/${applicationId}/cv`, { responseType: 'blob' });
  return response.data;
};

/** Downloads the shared vacancy's applications as an Excel file. */
export const downloadSharedApplicationsExcel = (token: string) =>
  downloadExcel(
    `/recruitment/shared-applications/${token}/export/excel`,
    'applications.xlsx'
  );

export interface SharedApplicationDecision {
  status: 'ACCEPTED' | 'REJECTED';
  message?: string;
  /** The responsibility pledge was accepted (required by the backend) */
  acknowledged: true;
  /** Name typed as the "signature" in the pledge */
  signed_by: string;
}

export const decideSharedApplication = async (
  token: string,
  applicationId: string,
  data: SharedApplicationDecision
): Promise<{ id: string; status: 'ACCEPTED' | 'REJECTED' }> => {
  const response = await apiClient.patch<
    ApiResponse<{ id: string; status: 'ACCEPTED' | 'REJECTED' }>
  >(
    `/recruitment/shared-applications/${token}/${applicationId}/status`,
    data
  );
  return response.data.data;
};
