/** Mirrors App\Enums\ResumeSectionTypeEnum. Keep in sync with the PHP enum. */
export const ResumeSectionType = {
    PROFILE: 'profile',
    EXPERIENCE: 'experience',
    EDUCATION: 'education',
    SKILLS: 'skills',
    LANGUAGES: 'languages',
    PROJECTS: 'projects',
    CERTIFICATES: 'certificates',
    COURSES: 'courses',
    AWARDS: 'awards',
    ORGANIZATIONS: 'organizations',
    PUBLICATIONS: 'publications',
    VOLUNTEER: 'volunteer',
    INTERESTS: 'interests',
    REFERENCES: 'references',
    CUSTOM: 'custom',
} as const;

export type ResumeSectionTypeValue =
    (typeof ResumeSectionType)[keyof typeof ResumeSectionType];
