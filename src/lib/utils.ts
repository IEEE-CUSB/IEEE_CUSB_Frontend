import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

// Helper to truncate meta descriptions cleanly to ~160 chars
export const formatMetaDescription = (text?: string) => {
    if (!text)
        return 'Explore hands-on technical workshops organized by IEEE CUSB.';
    const plainText = text.replace(/<[^>]*>/g, '').trim();
    return plainText.length > 160 ? `${plainText.slice(0, 157)}...` : plainText;
};
