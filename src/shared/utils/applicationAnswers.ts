/**
 * Vacancy answers come in two formats:
 * - new: keyed by question id, { question, type, answer, url? }
 * - old: keyed by question text, the answer itself (files as full URLs)
 * This turns either one into the same shape for display.
 */
export interface ReadableAnswer {
  question: string;
  type?: string;
  answer: unknown;
  /** Link to open, for file answers */
  url?: string;
}

export const readAnswer = (key: string, value: unknown): ReadableAnswer => {
  if (
    value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    'answer' in value
  ) {
    const entry = value as {
      question?: string;
      type?: string;
      answer: unknown;
      url?: string;
    };
    return {
      question: entry.question || key,
      type: entry.type,
      answer: entry.answer,
      url: typeof entry.url === 'string' ? entry.url : undefined,
    };
  }
  const isLink = typeof value === 'string' && /^https?:\/\//i.test(value);
  return {
    question: key,
    answer: value,
    url: isLink ? (value as string) : undefined,
  };
};
