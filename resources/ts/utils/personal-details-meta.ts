import {
    AtSign,
    BookOpen,
    Briefcase,
    Calendar,
    Car,
    Clock,
    FileBadge,
    Flag,
    Globe,
    Heart,
    IdCard,
    Mail,
    MapPin,
    Phone,
    Terminal,
    User,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { GithubIcon } from '@/components/icons/github-icon';
import { LinkedinIcon } from '@/components/icons/linkedin-icon';
import type { PersonalDetailType } from '@/types/resume';

export interface PersonalDetailMeta {
    type: PersonalDetailType;
    label: string;
    placeholder: string;
    inputType?: 'text' | 'email' | 'tel';
    linkable?: boolean;
    group: 'core' | 'primary' | 'more';
    icon: ComponentType<{ size?: number | string; className?: string }>;
}

export const PERSONAL_DETAIL_CATALOG: PersonalDetailMeta[] = [
    {
        type: 'email',
        label: 'Email',
        placeholder: 'Enter Email',
        inputType: 'email',
        group: 'core',
        icon: Mail,
    },
    {
        type: 'phone',
        label: 'Phone',
        placeholder: 'Enter Phone',
        inputType: 'tel',
        group: 'core',
        icon: Phone,
    },
    {
        type: 'location',
        label: 'Location',
        placeholder: 'City, Country',
        group: 'core',
        icon: MapPin,
    },
    {
        type: 'linkedin',
        label: 'LinkedIn',
        placeholder: 'https://www.linkedin.com/in/username',
        linkable: true,
        group: 'primary',
        icon: LinkedinIcon,
    },
    {
        type: 'github',
        label: 'GitHub',
        placeholder: 'https://github.com/username',
        linkable: true,
        group: 'primary',
        icon: GithubIcon,
    },
    {
        type: 'website',
        label: 'Website',
        placeholder: 'https://yourwebsite.com',
        linkable: true,
        group: 'primary',
        icon: Globe,
    },
    {
        type: 'nationality',
        label: 'Nationality',
        placeholder: 'Enter Nationality',
        group: 'primary',
        icon: Flag,
    },
    {
        type: 'date_of_birth',
        label: 'Date of Birth',
        placeholder: 'MM/YYYY',
        group: 'primary',
        icon: Calendar,
    },
    {
        type: 'visa',
        label: 'Visa',
        placeholder: 'Enter Visa status',
        group: 'primary',
        icon: FileBadge,
    },
    {
        type: 'passport',
        label: 'Passport or id',
        placeholder: 'Enter Passport or ID',
        group: 'primary',
        icon: IdCard,
    },
    {
        type: 'availability',
        label: 'Availability',
        placeholder: 'e.g. Immediate',
        group: 'primary',
        icon: Clock,
    },
    {
        type: 'driving_license',
        label: 'Driving License',
        placeholder: 'e.g. Class B',
        group: 'more',
        icon: Car,
    },
    {
        type: 'marital_status',
        label: 'Marital Status',
        placeholder: 'Enter Marital Status',
        group: 'more',
        icon: Heart,
    },
    {
        type: 'gender',
        label: 'Gender',
        placeholder: 'Enter Gender',
        group: 'more',
        icon: User,
    },
    {
        type: 'portfolio',
        label: 'Portfolio',
        placeholder: 'https://portfolio.com',
        linkable: true,
        group: 'more',
        icon: Briefcase,
    },
    {
        type: 'twitter',
        label: 'X / Twitter',
        placeholder: 'https://x.com/username',
        linkable: true,
        group: 'more',
        icon: AtSign,
    },
    {
        type: 'medium',
        label: 'Medium',
        placeholder: 'https://medium.com/@username',
        linkable: true,
        group: 'more',
        icon: BookOpen,
    },
    {
        type: 'stackoverflow',
        label: 'Stack Overflow',
        placeholder: 'https://stackoverflow.com/users/...',
        linkable: true,
        group: 'more',
        icon: Terminal,
    },
];

const BY_TYPE = new Map<string, PersonalDetailMeta>(
    PERSONAL_DETAIL_CATALOG.map((item) => [item.type, item]),
);

export const getPersonalDetailMeta = (type: string): PersonalDetailMeta =>
    BY_TYPE.get(type) ?? {
        type: 'website',
        label: type,
        placeholder: `Enter ${type}`,
        group: 'more',
        icon: Globe,
    };
