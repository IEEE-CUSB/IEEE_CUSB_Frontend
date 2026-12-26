import { apiClient } from '@/shared/config/api.config';
import { API_ENDPOINTS } from '@/shared/constants/apiConstants';
import type { Event, EventRegistration, PaginationParams, EventApiResponse, PaginatedEventsResponse } from '@/shared/types/events.types';
import type {
  GuestApplicantInfo,
  RegistrationAnswers,
  RegistrationQuestion,
} from '@/shared/types/common';

/**
 * Events API Service
 */
export const eventsApi = {
  /**
   * Get all events with pagination
   * Backend returns: { data: { data: Event[], total, page, limit, totalPages }, count, message }
   */
  getEvents: async (
    params: PaginationParams
  ): Promise<PaginatedEventsResponse> => {
    const filteredParams = Object.fromEntries(
      Object.entries(params)
        .filter(([_, v]) => v !== undefined && v !== '')
        .map(([k, v]) => [k, String(v)])
    );
    const response = await apiClient.get<{ data: PaginatedEventsResponse }>(
      API_ENDPOINTS.EVENTS.GET_ALL,
      { params: filteredParams }
    );
    // Unwrap the nested data structure
    return response.data.data;
  },

  /**
   * Get a single event by ID
   */
  getEventById: async (id: string): Promise<Event> => {
    const response = await apiClient.get<EventApiResponse<Event>>(
      API_ENDPOINTS.EVENTS.GET_ONE(id)
    );
    return response.data.data;
  },

  /**
   * Get registration questions for an event
   */
  getEventQuestions: async (
    eventId: string
  ): Promise<RegistrationQuestion[]> => {
    const response = await apiClient.get<EventApiResponse<RegistrationQuestion[]>>(
      API_ENDPOINTS.EVENTS.GET_QUESTIONS(eventId)
    );
    return response.data.data;
  },

  /**
   * Register for an event
   */
  registerForEvent: async (
    eventId: string,
    answers?: RegistrationAnswers,
    guestInfo?: GuestApplicantInfo
  ): Promise<EventRegistration> => {
    const body: Record<string, unknown> = {};
    if (answers) body.answers = answers;
    if (guestInfo) body.guest_info = guestInfo;
    const response = await apiClient.post<EventApiResponse<EventRegistration>>(
      API_ENDPOINTS.EVENTS.REGISTER(eventId),
      Object.keys(body).length > 0 ? body : undefined
    );
    return response.data.data;
  },

  /**
   * Cancel event registration
   */
  cancelRegistration: async (eventId: string): Promise<EventRegistration> => {
    const response = await apiClient.patch<EventApiResponse<EventRegistration>>(
      API_ENDPOINTS.EVENTS.CANCEL_REGISTRATION(eventId)
    );
    return response.data.data;
  },
};
