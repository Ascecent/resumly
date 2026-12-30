import { Box, Card, CardContent, Typography } from '@mui/material';
import { Camera, Pencil } from 'lucide-react';
import { useRef } from 'react';
import type { ResumeDocument } from '@/types/resume';
import { getPersonalDetailMeta } from '@/utils/personal-details-meta';

interface PersonalDetailsCardProps {
    resume: ResumeDocument;
    onEdit: () => void;
    onUploadPhoto: (file: File) => void;
}

export const PersonalDetailsCard = ({
    resume,
    onEdit,
    onUploadPhoto,
}: PersonalDetailsCardProps) => {
    const fileRef = useRef<HTMLInputElement | null>(null);

    const handleEditClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        event.stopPropagation();
        onEdit();
    };

    const handlePhotoClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        event.stopPropagation();
        fileRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        if (file) {
            onUploadPhoto(file);
        }

        event.target.value = '';
    };

    const visibleDetails = resume.personalDetails.filter(
        (detail) =>
            Boolean(detail.value) ||
            ['email', 'phone', 'location'].includes(detail.type),
    );

    return (
        <Card
            onClick={onEdit}
            className="cursor-pointer rounded-2xl! bg-white! shadow-xs! ring-1 ring-black/6 transition-shadow hover:shadow-sm!"
        >
            <CardContent className="relative flex items-center justify-between gap-4 p-6!">
                <button
                    type="button"
                    aria-label="Edit personal details"
                    onClick={handleEditClick}
                    className="absolute top-4 right-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-linear-to-r from-[#ec1c79] to-[#ff6b57] text-white shadow-xs transition-transform hover:scale-105"
                >
                    <Pencil size={14} />
                </button>

                <Box className="flex min-w-0 flex-1 flex-col gap-4">
                    <Box className="flex flex-col gap-0.5 pr-10">
                        <Typography
                            variant="h5"
                            className="truncate text-xl! font-bold! tracking-tight! text-neutral-950!"
                        >
                            {resume.fullName || 'Your Name'}
                        </Typography>
                        <Typography className="truncate text-[15px]! font-medium! text-neutral-600!">
                            {resume.headline || 'Professional Title'}
                        </Typography>
                    </Box>

                    <Box className="flex flex-col gap-2">
                        {visibleDetails.map((detail, index) => {
                            const meta = getPersonalDetailMeta(detail.type);
                            const Icon = meta.icon;

                            return (
                                <Box
                                    key={`${detail.type}-${index}`}
                                    className="flex items-center gap-2 text-[15px]"
                                >
                                    <Icon
                                        size={16}
                                        className={
                                            detail.value
                                                ? 'shrink-0 text-neutral-700'
                                                : 'shrink-0 text-neutral-300'
                                        }
                                    />
                                    <span
                                        className={
                                            detail.value
                                                ? 'truncate text-neutral-800'
                                                : 'truncate text-neutral-400'
                                        }
                                    >
                                        {detail.value || meta.label}
                                    </span>
                                </Box>
                            );
                        })}
                    </Box>
                </Box>

                <button
                    type="button"
                    aria-label="Upload profile photo"
                    onClick={handlePhotoClick}
                    className="mt-4 flex h-24 w-24 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-[#f0f1f4] text-neutral-400 transition-colors hover:bg-[#e5e7ec] hover:text-neutral-600"
                >
                    {resume.photoUrl ? (
                        <img
                            src={resume.photoUrl}
                            alt=""
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <Camera size={26} />
                    )}
                </button>

                <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                />
            </CardContent>
        </Card>
    );
};
