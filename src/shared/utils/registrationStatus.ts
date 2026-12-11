export type RegistrationStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'cancelled'
  | 'attended';

/**
 * Reads the current user's registration status from an event or workshop.
 * Workshops send `registration_status`; events send the `registration` row.
 */
export const getRegistrationStatus = (entity: {
  registration_status?: string | null;
  registration?: { status?: string | null } | null;
}): RegistrationStatus | null =>
  ((entity.registration_status ??
    entity.registration?.status ??
    null) as RegistrationStatus | null) || null;
