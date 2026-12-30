import {
    Award,
    BookOpen,
    Briefcase,
    Building2,
    FileBadge,
    FolderGit2,
    GraduationCap,
    Heart,
    Languages,
    Layers,
    Sparkles,
    Trophy,
    User,
    Users,
    Wrench,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { ResumeSectionType } from '@/enums/resume-section-type';
import type { ResumeSectionTypeValue } from '@/enums/resume-section-type';

export interface SectionUiMeta {
    icon: LucideIcon;
    titleLabel: string;
    organizationLabel: string;
    descriptionPlaceholder: string;
    summary: string;
}

const DEFAULT_META: SectionUiMeta = {
    icon: Layers,
    titleLabel: 'Title',
    organizationLabel: 'Organization',
    descriptionPlaceholder: 'Add key details and achievements…',
    summary: 'Add custom entries tailored to your background.',
};

const SECTION_UI_META: Record<ResumeSectionTypeValue, SectionUiMeta> = {
    [ResumeSectionType.PROFILE]: {
        icon: User,
        titleLabel: 'Summary',
        organizationLabel: 'Organization',
        descriptionPlaceholder:
            'Write a concise summary of your experience and goals…',
        summary: 'Introduce yourself with a short career summary.',
    },
    [ResumeSectionType.EXPERIENCE]: {
        icon: Briefcase,
        titleLabel: 'Job Title',
        organizationLabel: 'Employer',
        descriptionPlaceholder:
            'Describe your role, impact, and measurable achievements…',
        summary: 'Showcase your work history, roles, and results.',
    },
    [ResumeSectionType.EDUCATION]: {
        icon: GraduationCap,
        titleLabel: 'Degree',
        organizationLabel: 'School',
        descriptionPlaceholder: 'Add a description of your education entry…',
        summary: 'Highlight degrees, coursework, and academic honors.',
    },
    [ResumeSectionType.SKILLS]: {
        icon: Wrench,
        titleLabel: 'Skill',
        organizationLabel: 'Category',
        descriptionPlaceholder: 'Add skill details…',
        summary: 'List technical and core competencies cleanly.',
    },
    [ResumeSectionType.LANGUAGES]: {
        icon: Languages,
        titleLabel: 'Language',
        organizationLabel: 'Certification',
        descriptionPlaceholder: 'Add proficiency notes…',
        summary: 'Share spoken languages and proficiency levels.',
    },
    [ResumeSectionType.PROJECTS]: {
        icon: FolderGit2,
        titleLabel: 'Project Title',
        organizationLabel: 'Organization / Client',
        descriptionPlaceholder:
            'Explain what you built, tools used, and outcomes…',
        summary: 'Feature notable personal, open-source, or work projects.',
    },
    [ResumeSectionType.CERTIFICATES]: {
        icon: FileBadge,
        titleLabel: 'Certificate',
        organizationLabel: 'Issuer',
        descriptionPlaceholder: 'Add credential details or score…',
        summary: 'Add licenses, certifications, and test scores.',
    },
    [ResumeSectionType.COURSES]: {
        icon: BookOpen,
        titleLabel: 'Course',
        organizationLabel: 'Institution',
        descriptionPlaceholder: 'Describe what the course covered…',
        summary: 'Highlight specialized training and completed courses.',
    },
    [ResumeSectionType.AWARDS]: {
        icon: Trophy,
        titleLabel: 'Award',
        organizationLabel: 'Issuer',
        descriptionPlaceholder: 'Describe why you received this recognition…',
        summary: 'Call out honors, scholarships, and competitions.',
    },
    [ResumeSectionType.ORGANIZATIONS]: {
        icon: Building2,
        titleLabel: 'Role',
        organizationLabel: 'Organization',
        descriptionPlaceholder: 'Describe your involvement and contributions…',
        summary: 'List clubs, associations, or community groups.',
    },
    [ResumeSectionType.PUBLICATIONS]: {
        icon: Award,
        titleLabel: 'Publication Title',
        organizationLabel: 'Publisher / Journal',
        descriptionPlaceholder: 'Add summary or co-authors…',
        summary: 'Share articles, papers, or books you authored.',
    },
    [ResumeSectionType.VOLUNTEER]: {
        icon: Heart,
        titleLabel: 'Role',
        organizationLabel: 'Organization',
        descriptionPlaceholder: 'Describe your volunteer contributions…',
        summary: 'Highlight community work and unpaid leadership.',
    },
    [ResumeSectionType.INTERESTS]: {
        icon: Sparkles,
        titleLabel: 'Interest',
        organizationLabel: 'Details',
        descriptionPlaceholder: 'Add interest notes…',
        summary: 'Add personal interests or hobbies.',
    },
    [ResumeSectionType.REFERENCES]: {
        icon: Users,
        titleLabel: 'Name',
        organizationLabel: 'Company & Position',
        descriptionPlaceholder: 'Add contact info or relationship note…',
        summary: 'Include professional references upon request.',
    },
    [ResumeSectionType.CUSTOM]: DEFAULT_META,
};

export const getSectionUiMeta = (type: string): SectionUiMeta =>
    SECTION_UI_META[type as ResumeSectionTypeValue] ?? DEFAULT_META;
