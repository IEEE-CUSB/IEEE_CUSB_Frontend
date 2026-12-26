import { User } from './auth.types';



export type EventLocationType = 'physical' | 'virtual' | 'hybrid';

export interface EventSpeaker {
  id: string;
  event_id: string;
  name: string;
  affiliation?: string | null;
  topic?: string | null;
  topic_description?: string | null;
  bio?: string | null;
  profile_url?: string | null;
  image_url?: string | null;
  image_public_id?: string | null;
  sort_order: number;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  category_id?: string | null;
  category?: {
    id: string;
    name: string;
    type: string;
  } | null;
  sub_category?: string | null;
  location: string;
  location_type?: EventLocationType;
  map_url?: string | null;
  vtools_id?: number | null;
  vtools_url?: string | null;
  start_time: string;
  end_time: string;
  capacity: number;
  attendees_count?: number | null;
  ieee_members_count?: number | null;
  hosts?: string[] | null;
  cosponsors?: string[] | null;
  tags?: string[];
  remainingSpots: number;
  is_full: boolean;
  registration_deadline: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  image_url?: string | null;
  image_public_id?: string | null;
  images?: EventGalleryImage[];
  speakers?: EventSpeaker[];
  is_registered?: boolean;
  registration_id?: string;
  /** The current user's registration status (workshops) */
  registration_status?: string | null;
  /** The current user's registration row (events) */
  registration?: { status?: string | null } | null;
  is_published?: boolean;
  requires_cv?: boolean;
  allow_guest_registration?: boolean;
}

/**
 * Event gallery image entity
 */
export interface EventGalleryImage {
  id: string;
  event_id: string;
  image_url: string;
  image_public_id: string;
  caption?: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

/**
 * Event registration status enum
 */
enum EventRegistrationStatus {
  REGISTERED = 'registered',
  WAITLISTED = 'waitlisted',
  CANCELLED = 'cancelled',
  ATTENDED = 'attended',
}

/**
 * Event registration entity type
 */
export interface EventRegistration {
  id: string;
  user_id: string;
  event_id: string;
  status: EventRegistrationStatus;
  created_at: string;
  updated_at: string;
  user?: User;
}

/**
 * Pagination params
 */
export interface PaginationParams {
  page: number;
  limit: number;
  search?: string;
  [key: string]: any;
}

/**
 * API Response wrapper (matches backend response format)
 */
export interface EventApiResponse<T> {
  data: T;
  count: number;
  message: string;
}

/**
 * Paginated Events Response
 */
export interface PaginatedEventsResponse {
  data: Event[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  count: number;
  message: string;
}

// Default export for backward compatibility
export default Event;
