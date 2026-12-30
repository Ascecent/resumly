/** Mirrors App\Enums\ResumeTemplateKeyEnum. Keep in sync with the PHP enum. */
export const ResumeTemplateKey = {
    CLASSIC: 'classic',
    MODERN: 'modern',
    COMPACT: 'compact',
    SIDEBAR: 'sidebar',
} as const;

export type ResumeTemplateKeyValue =
    (typeof ResumeTemplateKey)[keyof typeof ResumeTemplateKey];
