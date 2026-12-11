import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const DEFAULT_META_DESCRIPTION =
    'Official website of IEEE Cairo University Student Branch — empowering students through technical workshops, events, and innovation.';

// Helper to truncate meta descriptions cleanly to ~160 chars.
// `fallback` is used when there is no usable text, so each page can
// pass a description that fits it (event, workshop, vacancy...).
export const formatMetaDescription = (
    text?: string | null,
    fallback: string = DEFAULT_META_DESCRIPTION
) => {
    const plainText = (text ?? '')
        .replace(/<[^>]*>/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    if (!plainText) return fallback;
    return plainText.length > 160 ? `${plainText.slice(0, 157)}...` : plainText;
};
