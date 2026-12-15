/**
 * API Endpoints Constants
 */

export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH_TOKEN: '/auth/token/refresh',
    ME: '/auth/me',
    SEND_EMAIL_OTP: '/auth/otp/email/send',
    VERIFY_EMAIL_OTP: '/auth/otp/email/verify',
    SEND_PASSWORD_OTP: '/auth/otp/password/send',
    CHECK_PASSWORD_OTP: '/auth/otp/password/check',
    RESET_PASSWORD: '/auth/password/reset',
    CHANGE_PASSWORD: '/auth/password/change',
    GOOGLE_AUTH: '/auth/google',
    GOOGLE_CALLBACK: '/auth/google/callback',
    GITHUB_AUTH: '/auth/github',
    GITHUB_CALLBACK: '/auth/github/callback',
    COMPLETE_OAUTH_PROFILE: '/auth/oauth/complete-profile',
  },

  // Users endpoints
  USERS: {
    GET_USER: (id: string) => `/users/${id}`,
    UPDATE_USER: (id: string) => `/users/${id}`,
    DELETE_USER: (id: string) => `/users/${id}`,
    // CV endpoints
    UPLOAD_CV: '/users/me/cv/upload',
    DOWNLOAD_CV: '/users/me/cv/download',
    DELETE_CV: '/users/me/cv',
    // Applications endpoints
    GET_MY_APPLICATIONS: '/users/me/applications',
  },

  // Awards endpoints
  AWARDS: {
    GET_ALL: '/awards',
    GET_ONE: (id: string) => `/awards/${id}`,
  },

  // Events endpoints
  EVENTS: {
    GET_ALL: '/events',
    GET_ONE: (id: string) => `/events/${id}`,
    REGISTER: (id: string) => `/events/${id}/register`,
    CANCEL_REGISTRATION: (id: string) => `/events/${id}/cancel`,
    GET_QUESTIONS: (id: string) => `/events/${id}/questions`,
  },

  // Committees endpoints
  COMMITTEES: {
    GET_ALL: '/committees',
    GET_ONE: (id: string) => `/committees/${id}`,
  },

  COMMITTEE_CATEGORIES: {
    GET_ALL: '/categories',
  },

  CATEGORIES: {
    GET_ALL: '/categories',
  },

  // Board endpoints
  BOARD: {
    GET_ALL: '/board',
    GET_OFFICERS: '/board/officers',
  },

  // Workshops endpoints
  WORKSHOPS: {
    GET_ALL: '/workshops',
    GET_ONE: (id: string) => `/workshops/${id}`,

    // Registrations
    REGISTER: (id: string) => `/workshops/${id}/register`,
    CANCEL_REGISTRATION: (id: string) => `/workshops/${id}/cancel`,
    GET_QUESTIONS: (id: string) => `/workshops/${id}/questions`,
  },
  // Recruitment endpoints
  RECRUITMENT: {
    GET_VACANCIES: '/recruitment/vacancies',
    APPLY: (id: string) => `/recruitment/vacancies/${id}/apply`,
    REVOKE_APPLICATION: (id: string) => `/recruitment/applications/${id}`,
  },
} as const;

/**
 * Query Keys for React Query
 */
export const QUERY_KEYS = {
  AUTH: {
    CURRENT_USER: ['auth', 'current-user'],
  },
  USERS: {
    ALL: ['users'],
    MY_APPLICATIONS: ['users', 'my-applications'],
  },
  EVENTS: {
    ALL: ['events'],
    INFINITE: ['events', 'infinite'],
    ONE: (id: string) => ['events', id],
    QUESTIONS: (id: string) => ['events', id, 'questions'],
  },
  COMMITTEES: {
    ALL: ['committees'],
    INFINITE: ['committees', 'infinite'],
    ONE: (id: string) => ['committees', id],
    ONE_MEMBER: (committeeId: string, id: string) => [
      'committees',
      committeeId,
      'members',
      id,
    ],
  },
  COMMITTEE_CATEGORIES: {
    ALL: ['categories'],
    ONE: (id: string) => ['categories', id],
  },
  CATEGORIES: {
    ALL: ['admin_categories'],
  },
  AWARDS: {
    ALL: ['awards'],
    ONE: (id: string) => ['awards', id],
  },
  BOARD: {
    ALL: ['board'],
  },
  WORKSHOPS: {
    ALL: ['workshops'],
    ONE: (id: string) => ['workshops', id],
    QUESTIONS: (id: string) => ['workshops', id, 'questions'],
  },
  RECRUITMENT: {
    VACANCIES: ['recruitment', 'vacancies'],
  },
} as const;
