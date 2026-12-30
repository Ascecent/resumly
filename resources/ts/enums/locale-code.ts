/** Mirrors App\Enums\LocaleCodeEnum. Keep in sync with the PHP enum. */
export const LocaleCode = {
    ENGLISH: 'en',
    SPANISH: 'es',
    FRENCH: 'fr',
    GERMAN: 'de',
    PORTUGUESE: 'pt',
    ITALIAN: 'it',
} as const;

export type LocaleCodeValue = (typeof LocaleCode)[keyof typeof LocaleCode];
