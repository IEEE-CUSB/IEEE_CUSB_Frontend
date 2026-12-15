/**
 * Member roles within a committee
 */
export enum MemberRole {
  HEAD = 'head',
  VICE_HEAD = 'vice_head',
  MEMBER = 'member',
}

// ── Categories ──────────────────────────────────────────────

export interface CommitteeCategory {
  id: string;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
}

// ── Committees ──────────────────────────────────────────────

export interface Committee {
  id: string;
  name: string;
  about: string;
  category_id: string;
  category: CommitteeCategory;
  created_at: string;
  updated_at: string;
  members?: CommitteeMember[];
}

// ── Committee Members ───────────────────────────────────────

interface CommitteeMember {
  id: string;
  committee_id: string;
  name: string;
  email: string;
  role: MemberRole;
  image_url?: string;
  created_at: string;
  updated_at: string;
}

// ── Board Members ───────────────────────────────────────────

export interface BoardMember {
  id: string;
  name: string;
  email: string;
  role: string;
  image_url?: string;
  bio?: string;
  linkedin?: string;
  github?: string;
  twitter?: string;
  display_order: number;
  created_at: string;
  updated_at: string;
}

// ── API Response ────────────────────────────────────────────

export interface CommitteeApiResponse<T> {
  data: T;
  count: number;
  message: string;
}
