import type { ResumeSectionTypeValue } from '@/enums/resume-section-type';
import type { ResumeTemplateKeyValue } from '@/enums/resume-template-key';

export type EntryLayout =
    | 'left-column'
    | 'right-aligned'
    | 'two-row'
    | 'stacked';

export type EntryHeaderOrder = 'title-first' | 'org-first';

export type Theme = {
    font: string;
    accent: string;
    pageSize: string;
    margin: string;
    spacing: string;
    headingStyle: string;
    dateFormat: string;
    columns: string;
    serif: boolean;
    baseFontSize?: number;
    nameFontOffset?: number;
    headlineFontOffset?: number;
    headingFontOffset?: number;
    lineHeight?: number;
    entryGap?: number;
    marginX?: number;
    marginY?: number;
    headerAlign?: 'left' | 'center' | 'right';
    showPhoto?: boolean;
    showContactIcons?: boolean;
    entryLayout?: EntryLayout;
    entryHeaderOrder?: EntryHeaderOrder;
};

export type PersonalDetailType =
    | 'email'
    | 'phone'
    | 'location'
    | 'linkedin'
    | 'github'
    | 'website'
    | 'nationality'
    | 'date_of_birth'
    | 'visa'
    | 'passport'
    | 'availability'
    | 'driving_license'
    | 'marital_status'
    | 'gender'
    | 'portfolio'
    | 'twitter'
    | 'medium'
    | 'stackoverflow';

export type PersonalDetail = {
    type: PersonalDetailType;
    value: string;
    url: string | null;
};

export type SharedEntry = {
    id: string;
    position: number;
    startDate: string | null;
    endDate: string | null;
    isCurrent: boolean;
    url: string | null;
    level: string | null;
    visible: boolean;
};

export type Wording = {
    id: string;
    title: string;
    subtitle: string;
    organization: string;
    location: string;
    description: string;
};

export type FieldSync = {
    sourceHash: string;
    locked: boolean;
};

export type ResumeSection = {
    id: string;
    type: ResumeSectionTypeValue;
    position: number;
    visible: boolean;
    style: {
        headingAlign?: string;
        columns?: number;
        entryLayout?: EntryLayout;
        entryHeaderOrder?: EntryHeaderOrder;
    };
    entries: SharedEntry[];
    translation: {
        heading: string;
        body: string;
        entries: Wording[];
        sync: Record<string, FieldSync>;
    };
};

export type ResumeDocument = {
    id: string;
    title: string;
    templateKey: ResumeTemplateKeyValue;
    theme: Theme;
    masterLocale: string;
    autoSyncTranslations: boolean;
    personalDetails: PersonalDetail[];
    photoUrl: string | null;
    activeLocale: string;
    presentLabel: string;
    fullName: string;
    headline: string;
    headerSync: Record<string, FieldSync>;
    locales: Array<{
        locale: string;
        label: string;
        isMaster: boolean;
        fullName: string;
        headline: string;
        staleCount: number;
    }>;
    availableLocales: Array<{ locale: string; label: string }>;
    sectionTypes: Array<{
        value: ResumeSectionTypeValue;
        label: string;
        usesLevel: boolean;
        usesDescription: boolean;
        usesDates: boolean;
    }>;
    templates: Array<{
        key: ResumeTemplateKeyValue;
        label: string;
        theme: Theme;
        note: string | null;
    }>;
    sections: ResumeSection[];
};

export type ResumeListItem = {
    id: string;
    title: string;
    templateKey: ResumeTemplateKeyValue;
    pageSize: string;
    updatedAt: string;
    preview: ResumeDocument;
};

export type SaveResult = {
    resume: ResumeDocument;
    promptSync: boolean;
};
