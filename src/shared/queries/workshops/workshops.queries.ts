import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from './workshops.api';
import toast from 'react-hot-toast';
import { QUERY_KEYS } from '@/shared/constants/apiConstants';
import type { PaginatedWorkshopsResponse, Workshop } from '@/shared/types/workshops.types';
import { PaginationParams } from '@/shared/types/auth.types';
import type { InfiniteData } from '@tanstack/react-query';
import type {
  GuestApplicantInfo,
  RegistrationAnswers,
} from '@/shared/types/common';

type WorkshopsCache =
  | PaginatedWorkshopsResponse
  | InfiniteData<PaginatedWorkshopsResponse>
  | Workshop[]
  | Workshop;

const updateSingleWorkshopRegistration = (
  workshop: Workshop,
  workshopId: string,
  isRegistered: boolean
): Workshop => {
  if (workshop.id !== workshopId) return workshop;

  const currentSpots = workshop.remainingSpots ?? workshop.capacity ?? 0;
  const newSpots = isRegistered
    ? Math.max(0, currentSpots - 1)
    : currentSpots + 1;

  return {
    ...workshop,
    is_registered: isRegistered,
    remainingSpots: newSpots,
    is_full: newSpots === 0,
  };
};

const updateWorkshopRegistrationState = (
  cache: WorkshopsCache | undefined,
  workshopId: string,
  isRegistered: boolean
): WorkshopsCache | undefined => {
  if (!cache) return cache;

  // 1. Array of workshops
  if (Array.isArray(cache)) {
    return cache.map(workshop =>
      updateSingleWorkshopRegistration(workshop, workshopId, isRegistered)
    );
  }

  // 2. Infinite query structure { pages: [{ data: Workshop[] }] }
  if ('pages' in cache && Array.isArray(cache.pages)) {
    return {
      ...cache,
      pages: cache.pages.map(page => ({
        ...page,
        data: Array.isArray(page.data)
          ? page.data.map(workshop =>
              updateSingleWorkshopRegistration(
                workshop,
                workshopId,
                isRegistered
              )
            )
          : page.data,
      })),
    };
  }

  // 3. Paginated response { data: Workshop[] }
  if ('data' in cache && Array.isArray(cache.data)) {
    return {
      ...cache,
      data: cache.data.map(workshop =>
        updateSingleWorkshopRegistration(workshop, workshopId, isRegistered)
      ),
    };
  }

  // 4. Single Workshop object { id: string, ... }
  if ('id' in cache && (cache as Workshop).id === workshopId) {
    return updateSingleWorkshopRegistration(
      cache as Workshop,
      workshopId,
      isRegistered
    );
  }

  return cache;
};

const workshopListQueryFilter = {
  queryKey: QUERY_KEYS.WORKSHOPS.ALL,
  predicate: (query: { queryKey: readonly unknown[] }) => {
    const key = query.queryKey;
    if (
      typeof key[1] === 'string' &&
      key[1] !== 'infinite'
    ) {
      return false;
    }
    return true;
  },
};

// ==========================================
// WORKSHOPS
// ==========================================

export const useWorkshops = (params?: PaginationParams) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.WORKSHOPS.ALL, params],
    queryFn: () => api.getWorkshops(params),
  });
};

export const useGetWorkshopById = (id: string) => {
  return useQuery({
    queryKey: QUERY_KEYS.WORKSHOPS.ONE(id),
    queryFn: () => api.getWorkshop(id),
    enabled: !!id,
  });
};

// ==========================================
// REGISTRATIONS
// ==========================================

export const useWorkshopQuestions = (
  id: string,
  enabled: boolean = false
) => {
  return useQuery({
    queryKey: QUERY_KEYS.WORKSHOPS.QUESTIONS(id),
    queryFn: () => api.getWorkshopQuestions(id),
    enabled: enabled && !!id,
  });
};

export type RegisterWorkshopVariables =
  | string
  | {
      id: string;
      answers?: RegistrationAnswers;
      guestInfo?: GuestApplicantInfo;
    };

const resolveWorkshopId = (variables: RegisterWorkshopVariables): string =>
  typeof variables === 'string' ? variables : variables.id;

export const useRegisterWorkshop = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: RegisterWorkshopVariables) => {
      if (typeof variables === 'string') {
        return api.registerToWorkshop(variables);
      }
      return api.registerToWorkshop(
        variables.id,
        variables.answers,
        variables.guestInfo
      );
    },
    onSuccess: (_, variables) => {
      const workshopId = resolveWorkshopId(variables);
      const isSignedIn = Boolean(localStorage.getItem('access_token'));
      if (isSignedIn) {
        queryClient.setQueryData<Workshop>(
          QUERY_KEYS.WORKSHOPS.ONE(workshopId),
          old =>
            old ? updateSingleWorkshopRegistration(old, workshopId, true) : old
        );
        queryClient.setQueriesData<WorkshopsCache>(workshopListQueryFilter, old =>
          updateWorkshopRegistrationState(old, workshopId, true)
        );
      }
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.WORKSHOPS.ALL });
      toast.success('Successfully registered for the workshop');
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || 'Failed to register for workshop'
      );
    },
  });
};

export const useCancelWorkshopRegistration = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.cancelWorkshopRegistration(id),
    onMutate: async (workshopId: string) => {
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.WORKSHOPS.ALL });
      await queryClient.cancelQueries({
        queryKey: QUERY_KEYS.WORKSHOPS.ONE(workshopId),
      });

      const previousWorkshop = queryClient.getQueryData<Workshop>(
        QUERY_KEYS.WORKSHOPS.ONE(workshopId)
      );
      const previousWorkshops =
        queryClient.getQueriesData<WorkshopsCache>(workshopListQueryFilter);

      queryClient.setQueryData<Workshop>(
        QUERY_KEYS.WORKSHOPS.ONE(workshopId),
        old => (old ? updateSingleWorkshopRegistration(old, workshopId, false) : old)
      );

      queryClient.setQueriesData<WorkshopsCache>(workshopListQueryFilter, old =>
        updateWorkshopRegistrationState(old, workshopId, false)
      );

      return { previousWorkshop, previousWorkshops };
    },
    onSuccess: () => {
      toast.success('Registration cancelled successfully');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.WORKSHOPS.ALL });
    },
    onError: (error: any, workshopId, context) => {
      if (context?.previousWorkshop) {
        queryClient.setQueryData(
          QUERY_KEYS.WORKSHOPS.ONE(workshopId),
          context.previousWorkshop
        );
      }
      context?.previousWorkshops?.forEach(([queryKey, previousWorkshops]) => {
        queryClient.setQueryData(queryKey, previousWorkshops);
      });
      toast.error(
        error?.response?.data?.message || 'Failed to cancel registration'
      );
    },
  });
};
