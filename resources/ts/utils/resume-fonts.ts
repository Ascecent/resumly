export type ResumeFontCategory = 'sans' | 'serif' | 'mono';

export interface ResumeFontOption {
    family: string;
    category: ResumeFontCategory;
}

export const RESUME_FONT_GROUPS: ReadonlyArray<{
    category: ResumeFontCategory;
    label: string;
    fonts: ReadonlyArray<ResumeFontOption>;
}> = [
    {
        category: 'sans',
        label: 'Sans-serif',
        fonts: [
            { family: 'Instrument Sans', category: 'sans' },
            { family: 'Inter', category: 'sans' },
            { family: 'Lato', category: 'sans' },
            { family: 'Source Sans 3', category: 'sans' },
            { family: 'DM Sans', category: 'sans' },
            { family: 'Plus Jakarta Sans', category: 'sans' },
        ],
    },
    {
        category: 'serif',
        label: 'Serif',
        fonts: [
            { family: 'Source Serif 4', category: 'serif' },
            { family: 'Merriweather', category: 'serif' },
            { family: 'Lora', category: 'serif' },
            { family: 'EB Garamond', category: 'serif' },
            { family: 'Playfair Display', category: 'serif' },
        ],
    },
    {
        category: 'mono',
        label: 'Monospace',
        fonts: [{ family: 'JetBrains Mono', category: 'mono' }],
    },
];

const CATEGORY_BY_FAMILY = new Map<string, ResumeFontCategory>(
    RESUME_FONT_GROUPS.flatMap((group) =>
        group.fonts.map((font) => [font.family, font.category] as const),
    ),
);

const FALLBACK_BY_CATEGORY: Record<ResumeFontCategory, string> = {
    sans: 'ui-sans-serif, system-ui, -apple-system, sans-serif',
    serif: 'Georgia, "Times New Roman", serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, monospace',
};

export const resolveResumeFontFamily = (
    font: string | undefined,
    legacySerif?: boolean,
): string => {
    const trimmed = font?.trim();

    if (!trimmed) {
        return legacySerif
            ? `'Source Serif 4', ${FALLBACK_BY_CATEGORY.serif}`
            : `'Instrument Sans', ${FALLBACK_BY_CATEGORY.sans}`;
    }

    const category =
        CATEGORY_BY_FAMILY.get(trimmed) ?? (legacySerif ? 'serif' : 'sans');

    return `'${trimmed}', ${FALLBACK_BY_CATEGORY[category]}`;
};
