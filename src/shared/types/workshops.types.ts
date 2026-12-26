import { User } from './auth.types';



export interface WorkshopContent {
  sectionTitle: string;
  subSection: string[];
}

interface Instructor {
  id: string;
  name: string;
  bio: string;
  image_url?: string | null;
  image_public_id?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Workshop {
  id: string;
  title: string;
  description: string;
  category_id?: string | null;
  category?: {
    id: string;
    name: string;
    type: string;
  } | null;
  instructor?: string;
  instructors?: Instructor[];
  instructor_ids?: string[];
  content: WorkshopContent[];
  location: string;
  start_time: string;
  end_time: string;
  capacity: number;
  remainingSpots: number;
  is_full: boolean;
  registration_deadline: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  image_url?: string | null;
  image_public_id?: string | null;
  images?: WorkshopGalleryImage[];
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
 * Workshop gallery image entity
 */
export interface WorkshopGalleryImage {
  id: string;
  workshop_id: string;
  image_url: string;
  image_public_id: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

/**
 * Workshop registration status enum
 */
enum WorkshopRegistrationStatus {
  PENDING = 'pending',
  REGISTERED = 'registered',
  WAITLISTED = 'waitlisted',
  CANCELLED = 'cancelled',
  ATTENDED = 'attended',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
}

/**
 * Workshop registration entity type
 */
export interface WorkshopRegistration {
  id: string;
  user_id: string;
  workshop_id: string;
  status: WorkshopRegistrationStatus;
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
export interface WorkshopApiResponse<T> {
  data: T;
  count: number;
  message: string;
}

/**
 * Paginated Workshops Response
 */
export interface PaginatedWorkshopsResponse {
  data: Workshop[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  count: number;
  message: string;
}

// Default export for backward compatibility
export default Workshop;
