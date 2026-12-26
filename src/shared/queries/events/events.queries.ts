import {
  useMutation,
  useQuery,
  useQueryClient,
  useInfiniteQuery,
} from '@tanstack/react-query';
import type { InfiniteData } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { eventsApi } from './events.api';
import { QUERY_KEYS } from '@/shared/constants/apiConstants';
import type { Event, PaginationParams, PaginatedEventsResponse } from '@/shared/types/events.types';
import type {
  GuestApplicantInfo,
  RegistrationAnswers,
} from '@/shared/types/common';

type EventsCache =
  | PaginatedEventsResponse
  | InfiniteData<PaginatedEventsResponse>
  | Event[]
  | Event;

const updateSingleEventRegistration = (
  event: Event,
  eventId: string,
  isRegistered: boolean
): Event => {
  if (event.id !== eventId) return event;

  const currentSpots = event.remainingSpots ?? event.capacity ?? 0;
  const newSpots = isRegistered
    ? Math.max(0, currentSpots - 1)
    : currentSpots + 1;

  return {
    ...event,
    is_registered: isRegistered,
    remainingSpots: newSpots,
    is_full: newSpots === 0,
  };
};

const updateEventRegistrationState = (
  cache: EventsCache | undefined,
  eventId: string,
  isRegistered: boolean
): EventsCache | undefined => {
  if (!cache) return cache;

  // 1. Array of events
  if (Array.isArray(cache)) {
    return cache.map(event =>
      updateSingleEventRegistration(event, eventId, isRegistered)
    );
  }

  // 2. Infinite query structure { pages: [{ data: Event[] }] }
  if ('pages' in cache && Array.isArray(cache.pages)) {
    return {
      ...cache,
      pages: cache.pages.map(page => ({
        ...page,
        data: Array.isArray(page.data)
          ? page.data.map(event =>
              updateSingleEventRegistration(event, eventId, isRegistered)
            )
          : page.data,
      })),
    };
  }

  // 3. Paginated response { data: Event[] }
  if ('data' in cache && Array.isArray(cache.data)) {
    return {
      ...cache,
      data: cache.data.map(event =>
        updateSingleEventRegistration(event, eventId, isRegistered)
      ),
    };
  }

  // 4. Single Event object { id: string, ... }
  if ('id' in cache && (cache as Event).id === eventId) {
    return updateSingleEventRegistration(cache as Event, eventId, isRegistered);
  }

  return cache;
};

const eventListQueryFilter = {
  queryKey: QUERY_KEYS.EVENTS.ALL,
  predicate: (query: { queryKey: readonly unknown[] }) =>
    query.queryKey.length === 2 &&
    (query.queryKey[1] === 'infinite' ||
      query.queryKey[1] === undefined ||
      typeof query.queryKey[1] === 'object'),
};

/**
 * Hook to get all events with pagination
 */
export const useEvents = (params: PaginationParams) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.EVENTS.ALL, params],
    queryFn: () => eventsApi.getEvents(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Hook to get events with infinite scrolling
 */
export const useInfiniteEvents = (limit: number = 10) => {
  return useInfiniteQuery({
    queryKey: QUERY_KEYS.EVENTS.INFINITE,
    queryFn: ({ pageParam = 1 }) =>
      eventsApi.getEvents({ page: pageParam, limit }),
    getNextPageParam: (lastPage, allPages) => {
      const totalFetched = allPages.reduce(
        (acc, page) => acc + page.data.length,
        0
      );
      if (totalFetched < lastPage.count) {
        return allPages.length + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Hook to get a single event by ID
 */
export const useEvent = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: QUERY_KEYS.EVENTS.ONE(id),
    queryFn: () => eventsApi.getEventById(id),
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Hook to fetch registration questions for an event
 */
export const useEventQuestions = (eventId: string, enabled: boolean = false) => {
  return useQuery({
    queryKey: QUERY_KEYS.EVENTS.QUESTIONS(eventId),
    queryFn: () => eventsApi.getEventQuestions(eventId),
    enabled: enabled && !!eventId,
  });
};

export type RegisterForEventVariables =
  | string
  | {
      eventId: string;
      answers?: RegistrationAnswers;
      guestInfo?: GuestApplicantInfo;
    };

const resolveEventId = (variables: RegisterForEventVariables): string =>
  typeof variables === 'string' ? variables : variables.eventId;

/**
 * Hook to register for an event
 */
export const useRegisterForEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variables: RegisterForEventVariables) => {
      if (typeof variables === 'string') {
        return eventsApi.registerForEvent(variables);
      }
      return eventsApi.registerForEvent(
        variables.eventId,
        variables.answers,
        variables.guestInfo
      );
    },

    onSuccess: (_, variables) => {
      const eventId = resolveEventId(variables);
      const isSignedIn = Boolean(localStorage.getItem('access_token'));
      if (isSignedIn) {
        queryClient.setQueryData<Event>(QUERY_KEYS.EVENTS.ONE(eventId), old =>
          old ? updateSingleEventRegistration(old, eventId, true) : old
        );
        queryClient.setQueriesData<EventsCache>(eventListQueryFilter, old =>
          updateEventRegistrationState(old, eventId, true)
        );
      }
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.EVENTS.ALL });
      toast.success('Successfully registered for the event!');
    },

    onError: (error: any) => {
      const message =
        error?.response?.data?.message || 'Failed to register for event.';
      toast.error(message);
    },
  });
};

/**
 * Hook to cancel event registration
 */
export const useCancelRegistration = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (eventId: string) => eventsApi.cancelRegistration(eventId),
    onMutate: async (eventId: string) => {
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.EVENTS.ALL });
      await queryClient.cancelQueries({
        queryKey: QUERY_KEYS.EVENTS.ONE(eventId),
      });

      const previousEvent = queryClient.getQueryData<Event>(
        QUERY_KEYS.EVENTS.ONE(eventId)
      );
      const previousEvents =
        queryClient.getQueriesData<EventsCache>(eventListQueryFilter);

      queryClient.setQueryData<Event>(QUERY_KEYS.EVENTS.ONE(eventId), old =>
        old ? updateSingleEventRegistration(old, eventId, false) : old
      );
      queryClient.setQueriesData<EventsCache>(eventListQueryFilter, old =>
        updateEventRegistrationState(old, eventId, false)
      );

      return { previousEvent, previousEvents };
    },
    onError: (error: any, eventId, context) => {
      if (context?.previousEvent) {
        queryClient.setQueryData(
          QUERY_KEYS.EVENTS.ONE(eventId),
          context.previousEvent
        );
      }
      context?.previousEvents?.forEach(([queryKey, previousEvents]) => {
        queryClient.setQueryData(queryKey, previousEvents);
      });

      const message =
        error?.response?.data?.message || 'Failed to cancel registration.';
      toast.error(message);
    },
    onSuccess: () => {
      toast.success('Registration cancelled successfully!');
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.EVENTS.ALL,
      });
    },
  });
};

// ─── Event Image Hooks ──────────────────────────────────────────────────────

