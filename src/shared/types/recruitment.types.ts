import { User } from './auth.types';
import type { GuestApplicantInfo } from './common';

import { Category } from './category.types';

export interface ApiResponse<T> {
  data: T;
  message?: string;
  status_code?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  message?: string;
}

export type Society = 'MAIN' | 'CS' | 'RAS' | 'PES' | 'EMBS';
export const SOCIETIES: Society[] = ['MAIN', 'CS', 'RAS', 'PES', 'EMBS'];

interface Question {
  id?: string;
  type: 'TEXT' | 'LONG_TEXT' | 'MULTIPLE_CHOICE' | 'FILE';
  question_text: string;
  is_required: boolean;
  options?: string[];
  order?: number;
  allow_multiple_selection?: boolean;
}

export interface Vacancy {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  image_public_id: string | null;
  is_open: boolean;
  category_id?: string | null;
  category?: Category | null;
  questions?: Question[];
  society?: Society | null;
  requires_cv?: boolean;
  allow_guest_registration?: boolean;
  created_at: string;
  updated_at: string;
}

interface ApplicationExtraData {
  [key: string]: any; // To support dynamic answers
}

export interface Application {
  id: string;
  user_id: string;
  vacancy_id: string;
  vacancy?: Pick<Vacancy, 'id' | 'title'> | null;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  extra_data: ApplicationExtraData;
  created_at: string;
  updated_at: string;
  user: User;
}

export interface ApplyToVacancyRequest {
  extra_data: ApplicationExtraData;
  guest_info?: GuestApplicantInfo;
}

