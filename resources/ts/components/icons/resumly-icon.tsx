import { useId } from 'react';

interface ResumlyIconProps {
    size?: number | string;
    className?: string;
}

export const ResumlyIcon = ({ size = 36, className }: ResumlyIconProps) => {
    const gradientId = useId();

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
            className={className}
        >
            <defs>
                <linearGradient
                    id={gradientId}
                    x1="6"
                    y1="4"
                    x2="58"
                    y2="60"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop offset="0%" stopColor="#0d9488" />
                    <stop offset="100%" stopColor="#0284c7" />
                </linearGradient>
            </defs>

            <rect
                x="2"
                y="2"
                width="60"
                height="60"
                rx="15"
                fill={`url(#${gradientId})`}
            />
            <rect
                x="2.75"
                y="2.75"
                width="58.5"
                height="58.5"
                rx="14.25"
                stroke="#ffffff"
                strokeOpacity="0.18"
                strokeWidth="1.5"
            />
            <path
                d="M20 13C17.7909 13 16 14.7909 16 17V47C16 49.2091 17.7909 51 20 51H44C46.2091 51 48 49.2091 48 47V24.5L36.5 13H20Z"
                fill="#ffffff"
            />
            <path
                d="M36.5 13V21C36.5 22.933 38.067 24.5 40 24.5H48L36.5 13Z"
                fill="#99f6e4"
            />
            <rect
                x="22"
                y="22"
                width="11"
                height="4.2"
                rx="2.1"
                fill="#0f766e"
            />
            <rect
                x="22"
                y="30.5"
                width="20"
                height="3.2"
                rx="1.6"
                fill="#0f172a"
                fillOpacity="0.82"
            />
            <rect
                x="22"
                y="37"
                width="16.5"
                height="3.2"
                rx="1.6"
                fill="#64748b"
                fillOpacity="0.7"
            />
            <rect
                x="22"
                y="43.5"
                width="12"
                height="3.2"
                rx="1.6"
                fill="#0d9488"
                fillOpacity="0.55"
            />
        </svg>
    );
};
