import { dayjs } from '@/lib/dayjs';
import type { SharedEntry, Wording } from '@/types/resume';

export const stripHtml = (html: string): string =>
    html
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

export const formatResumeDate = (
    value: string | null,
    pattern: string,
): string => {
    if (!value) {
        return '';
    }

    const parsed = dayjs(value.length === 7 ? `${value}-01` : value);

    return parsed.isValid() ? parsed.format(pattern) : value;
};

export const defaultMarginMm = (margin: string): number => {
    if (margin === 'compact') {
        return 10;
    }

    if (margin === 'wide') {
        return 18;
    }

    return 13;
};

export const formatEntrySubtitle = (
    entry: SharedEntry,
    wording: Wording | undefined,
    presentLabel = 'Present',
): string => {
    if (entry.level) {
        return entry.level;
    }

    const dates = [
        entry.startDate,
        entry.isCurrent ? presentLabel : entry.endDate,
    ]
        .filter(Boolean)
        .join(' – ');

    return [wording?.organization, dates].filter(Boolean).join(' · ');
};
