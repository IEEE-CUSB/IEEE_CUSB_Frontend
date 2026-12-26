/**
 * Common types used across the application
 */

// API Response types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: 'success' | 'error';
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

// User types
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export type UserRole = 'admin' | 'user' | 'guest';

// Common UI types
export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface SelectOption<T = string> {
  label: string;
  value: T;
}

// Form types
export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'number' | 'select' | 'textarea';
  required?: boolean;
  placeholder?: string;
  options?: SelectOption[];
}

// Registration question & answer types (shared by Events & Workshops)
export interface RegistrationQuestion {
  id: string;
  event_id?: string;
  workshop_id?: string;
  question_text: string;
  type: 'TEXT' | 'LONG_TEXT' | 'MULTIPLE_CHOICE' | 'FILE';
  options?: string[] | null;
  is_required: boolean;
  order?: number;
  allow_multiple_selection?: boolean;
}

export type RegistrationAnswerValue = string | string[];
export type RegistrationAnswers = Record<string, RegistrationAnswerValue>;

export interface GuestApplicantInfo {
  name: string;
  email: string;
  phone: string;
  university: string;
  faculty: string;
  academic_year: number;
  major?: string;
  cv_file_key?: string;
}
