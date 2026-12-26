const STORAGE_KEY = 'ieee_guest_submissions_v1';

type SubmissionKind = 'event' | 'workshop' | 'vacancy';

type StoredMap = Record<SubmissionKind, string[]>;

const readStore = (): StoredMap => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { event: [], workshop: [], vacancy: [] };
    const parsed = JSON.parse(raw) as Partial<StoredMap>;
    return {
      event: Array.isArray(parsed.event) ? parsed.event : [],
      workshop: Array.isArray(parsed.workshop) ? parsed.workshop : [],
      vacancy: Array.isArray(parsed.vacancy) ? parsed.vacancy : [],
    };
  } catch {
    return { event: [], workshop: [], vacancy: [] };
  }
};

export const hasGuestSubmitted = (
  kind: SubmissionKind,
  id: string
): boolean => {
  return readStore()[kind].includes(id);
};

export const markGuestSubmitted = (kind: SubmissionKind, id: string): void => {
  try {
    const store = readStore();
    if (!store[kind].includes(id)) {
      store[kind].push(id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    }
  } catch {
    // ignore storage quota / private-mode errors
  }
};
