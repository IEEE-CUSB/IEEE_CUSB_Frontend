import { apiClient as api } from '@/shared/config/api.config';
import { API_ENDPOINTS } from '@/shared/constants/apiConstants';
import type { Workshop, WorkshopRegistration, WorkshopApiResponse, PaginatedWorkshopsResponse } from '@/shared/types/workshops.types';
import { PaginationParams } from '@/shared/types/auth.types';
import type {
  GuestApplicantInfo,
  RegistrationAnswers,
  RegistrationQuestion,
} from '@/shared/types/common';

// ==========================================
// WORKSHOPS
// ==========================================

export const getWorkshops = async (
  params?: PaginationParams
): Promise<PaginatedWorkshopsResponse> => {
  const filteredParams = params
    ? Object.fromEntries(
        Object.entries(params)
          .filter(([, v]) => v !== undefined && v !== '')
          .map(([k, v]) => [k, String(v)])
      )
    : undefined;

  const response = await api.get<{ data: PaginatedWorkshopsResponse }>(
    API_ENDPOINTS.WORKSHOPS.GET_ALL,
    {
      params: filteredParams,
    }
  );
  return response.data.data;
};

export const getWorkshop = async (id: string): Promise<Workshop> => {
  const response = await api.get<WorkshopApiResponse<Workshop>>(
    API_ENDPOINTS.WORKSHOPS.GET_ONE(id)
  );
  return response.data.data;
};

// ==========================================
// REGISTRATIONS
// ==========================================

export const getWorkshopQuestions = async (
  id: string
): Promise<RegistrationQuestion[]> => {
  const response = await api.get<WorkshopApiResponse<RegistrationQuestion[]>>(
    API_ENDPOINTS.WORKSHOPS.GET_QUESTIONS(id)
  );
  return response.data.data;
};

export const registerToWorkshop = async (
  id: string,
  answers?: RegistrationAnswers,
  guestInfo?: GuestApplicantInfo
): Promise<WorkshopRegistration> => {
  const body: Record<string, unknown> = {};
  if (answers) body.answers = answers;
  if (guestInfo) body.guest_info = guestInfo;
  const response = await api.post<WorkshopApiResponse<WorkshopRegistration>>(
    API_ENDPOINTS.WORKSHOPS.REGISTER(id),
    Object.keys(body).length > 0 ? body : undefined
  );
  return response.data.data;
};

export const cancelWorkshopRegistration = async (id: string): Promise<void> => {
  await api.patch(API_ENDPOINTS.WORKSHOPS.CANCEL_REGISTRATION(id));
};
