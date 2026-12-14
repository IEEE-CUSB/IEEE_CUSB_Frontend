import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { QUERY_KEYS } from '@/shared/constants/apiConstants';
import * as api from './recruitment.api';
import type { ApplyToVacancyRequest } from '@/shared/types/recruitment.types';

export const useGetVacancies = (params?: api.GetVacanciesParams) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.RECRUITMENT.VACANCIES, params],
    queryFn: () => api.getVacancies(params),
  });
};

export const useApplyToVacancy = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      vacancyId,
      data,
    }: {
      vacancyId: string;
      data: ApplyToVacancyRequest;
    }) => api.applyToVacancy(vacancyId, data),
    onSuccess: () => {
      toast.success('Successfully applied to the vacancy!');
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.USERS.MY_APPLICATIONS,
      });
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message ||
          'Failed to apply to the vacancy. Please try again.'
      );
    },
  });
};

export const useRevokeApplication = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => api.revokeApplication(id),
    onSuccess: () => {
      toast.success('Application revoked successfully.');
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.USERS.MY_APPLICATIONS,
      });
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message ||
          'Failed to revoke application. Please try again.'
      );
    },
  });
};

export const useVacancyById = (id: string) => {
  return useQuery({
    queryKey: ['vacancy', id],
    queryFn: () => api.getVacancyById(id),
    enabled: !!id,
  });
};
