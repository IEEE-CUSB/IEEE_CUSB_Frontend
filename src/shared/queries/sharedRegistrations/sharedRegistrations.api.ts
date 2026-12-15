import { apiClient } from '@/shared/config/api.config';
import type { ApiResponse } from '@/shared/types/recruitment.types';
import type { SharedApplicationDecision } from '@/shared/queries/recruitment/recruitment.api';

export type SharedRegistrationStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'cancelled'
  | 'attended';

export interface SharedRegistration {
  id: string;
  status: SharedRegistrationStatus;
  created_at: string;
  answers?: Record<string, unknown> | null;
  user?: {
    name?: string;
    username?: string;
    email?: string;
    phone?: string;
    university?: string;
    faculty?: string;
    academic_year?: number | string;
    major?: string;
    has_cv?: boolean;
  } | null;
}

export interface SharedRegistrationsData {
  kind: 'event' | 'workshop';
  target: { id: string; title: string };
  expiresAt: string;
  registrations: SharedRegistration[];
}

const base = (token: string) => `/shared-registrations/${token}`;

export const getSharedRegistrations = async (
  token: string
): Promise<SharedRegistrationsData> => {
  const response = await apiClient.get<ApiResponse<SharedRegistrationsData>>(
    base(token)
  );
  return response.data.data;
};

export const getSharedRegistrationCv = async (
  token: string,
  registrationId: string
): Promise<Blob> => {
  const response = await apiClient.get<Blob>(
    `${base(token)}/${registrationId}/cv`,
    { responseType: 'blob' }
  );
  return response.data;
};

/** Downloads the registrations as an Excel file, named by the backend. */
export const downloadSharedRegistrationsExcel = async (token: string) => {
  const response = await apiClient.get<Blob>(`${base(token)}/export/excel`, {
    responseType: 'blob',
  });
  const disposition = String(response.headers['content-disposition'] ?? '');
  const fileName =
    /filename="([^"]+)"/.exec(disposition)?.[1] ?? 'registrations.xlsx';
  const url = URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

export const decideSharedRegistration = async (
  token: string,
  registrationId: string,
  data: SharedApplicationDecision
): Promise<{ id: string; status: SharedRegistrationStatus }> => {
  const response = await apiClient.patch<
    ApiResponse<{ id: string; status: SharedRegistrationStatus }>
  >(`${base(token)}/${registrationId}/status`, data);
  return response.data.data;
};
