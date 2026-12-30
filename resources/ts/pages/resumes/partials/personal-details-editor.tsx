import {
    Box,
    Button,
    Card,
    CardContent,
    IconButton,
    Switch,
    Tooltip,
    Typography,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers';
import type { Dayjs } from 'dayjs';
import {
    AlignCenter,
    AlignLeft,
    AlignRight,
    ArrowLeft,
    ArrowUpDown,
    Camera,
    Check,
    ChevronDown,
    ChevronUp,
    Link2,
    Plus,
    RefreshCw,
    SlidersHorizontal,
    Trash2,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { ResumeTemplateKey } from '@/enums/resume-template-key';
import { dayjs } from '@/lib/dayjs';
import type {
    PersonalDetail,
    PersonalDetailType,
    ResumeDocument,
    Theme,
} from '@/types/resume';
import {
    getPersonalDetailMeta,
    PERSONAL_DETAIL_CATALOG,
} from '@/utils/personal-details-meta';

interface PersonalDetailsEditorProps {
    resume: ResumeDocument;
    onChange: (patch: Partial<ResumeDocument>) => void;
    onUploadPhoto: (file: File) => void;
    onUseTranslation: (field: 'full_name' | 'headline') => void;
    onDone: () => void;
}

const INPUT_CLASS =
    'w-full rounded-xl bg-[#f1f5f9] px-4 py-3 text-[15px] text-neutral-950 outline-none ring-1 ring-transparent transition-all placeholder:text-neutral-400 focus:bg-white focus:ring-neutral-400';

const parseDateOfBirthValue = (value: string): Dayjs | null => {
    const trimmed = value.trim();

    if (!trimmed) {
        return null;
    }

    const parsed = /^\d{2}\/\d{4}$/.test(trimmed)
        ? dayjs(trimmed, 'MM/YYYY')
        : dayjs(trimmed);

    return parsed.isValid() ? parsed : null;
};

const ALIGN_OPTIONS = [
    { value: 'left', icon: AlignLeft },
    { value: 'center', icon: AlignCenter },
    { value: 'right', icon: AlignRight },
] as const;

export const PersonalDetailsEditor = ({
    resume,
    onChange,
    onUploadPhoto,
    onUseTranslation,
    onDone,
}: PersonalDetailsEditorProps) => {
    const fileRef = useRef<HTMLInputElement | null>(null);
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
    const [openLinks, setOpenLinks] = useState<Record<string, boolean>>({});
    const [showMoreDetails, setShowMoreDetails] = useState(false);
    const [customizeOpen, setCustomizeOpen] = useState(false);

    const isNonMaster = resume.activeLocale !== resume.masterLocale;
    const nameLocked =
        isNonMaster && Boolean(resume.headerSync.full_name?.locked);
    const headlineLocked =
        isNonMaster && Boolean(resume.headerSync.headline?.locked);

    const details = resume.personalDetails;
    const activeTypes = new Set(details.map((item) => item.type));

    const availablePrimary = PERSONAL_DETAIL_CATALOG.filter(
        (item) =>
            !activeTypes.has(item.type) &&
            (item.group === 'core' || item.group === 'primary'),
    );
    const availableMore = PERSONAL_DETAIL_CATALOG.filter(
        (item) => !activeTypes.has(item.type) && item.group === 'more',
    );
    const visibleAddChips = showMoreDetails
        ? [...availablePrimary, ...availableMore]
        : availablePrimary;

    const headerAlign = resume.theme.headerAlign ?? 'left';
    const showPhoto =
        resume.theme.showPhoto ??
        resume.templateKey !== ResumeTemplateKey.CLASSIC;
    const showContactIcons = resume.theme.showContactIcons ?? true;

    const updateTheme = (patch: Partial<Theme>) => {
        onChange({ theme: { ...resume.theme, ...patch } });
    };

    const handleTriggerFileInput = () => {
        fileRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        if (file) {
            onUploadPhoto(file);
        }

        event.target.value = '';
    };

    const handleFullNameChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        onChange({ fullName: event.target.value });
    };

    const handleHeadlineChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        onChange({ headline: event.target.value });
    };

    const handleUseFullNameTranslation = () => {
        onUseTranslation('full_name');
    };

    const handleUseHeadlineTranslation = () => {
        onUseTranslation('headline');
    };

    const updateDetail = (index: number, patch: Partial<PersonalDetail>) => {
        onChange({
            personalDetails: details.map((item, idx) =>
                idx === index ? { ...item, ...patch } : item,
            ),
        });
    };

    const handleAddDetail = (type: PersonalDetailType) => {
        onChange({
            personalDetails: [...details, { type, value: '', url: null }],
        });
    };

    const handleRemoveDetail = (index: number) => {
        onChange({
            personalDetails: details.filter((_, idx) => idx !== index),
        });
    };

    const handleDateOfBirthChange = (index: number, value: Dayjs | null) => {
        if (!value) {
            updateDetail(index, { value: '' });

            return;
        }

        if (value.isValid()) {
            updateDetail(index, { value: value.format('MMM D, YYYY') });
        }
    };

    const handleToggleLink = (linkKey: string, currentlyVisible: boolean) => {
        setOpenLinks((current) => ({
            ...current,
            [linkKey]: !currentlyVisible,
        }));
    };

    const handleDragOver = (event: React.DragEvent) => {
        event.preventDefault();
    };

    const handleDragEnd = () => {
        setDraggedIndex(null);
    };

    const handleDropDetail = (targetIndex: number) => {
        if (draggedIndex === null || draggedIndex === targetIndex) {
            setDraggedIndex(null);

            return;
        }

        const moved = details[draggedIndex];

        if (moved) {
            const withoutMoved = details.toSpliced(draggedIndex, 1);
            const reordered = withoutMoved.toSpliced(targetIndex, 0, moved);
            onChange({ personalDetails: reordered });
        }

        setDraggedIndex(null);
    };

    const handleToggleMoreDetails = () => {
        setShowMoreDetails((open) => !open);
    };

    const handleToggleCustomize = () => {
        setCustomizeOpen((open) => !open);
    };

    const handleToggleShowPhoto = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        updateTheme({ showPhoto: event.target.checked });
    };

    const handleToggleShowIcons = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        updateTheme({ showContactIcons: event.target.checked });
    };

    return (
        <Box className="flex flex-col gap-4">
            <Card className="rounded-2xl! bg-white! shadow-xs! ring-1 ring-black/6">
                <CardContent className="flex flex-col gap-6 p-6!">
                    <Box className="flex items-center gap-2 border-b border-neutral-100 pb-4">
                        <Tooltip title="Back to sections">
                            <IconButton
                                size="small"
                                aria-label="Back to sections"
                                onClick={onDone}
                                className="rounded-xl! bg-[#f1f5f9]! p-2! text-neutral-700! hover:bg-[#e2e8f0]! hover:text-neutral-950!"
                            >
                                <ArrowLeft size={18} />
                            </IconButton>
                        </Tooltip>
                        <Typography
                            variant="h5"
                            className="truncate text-2xl! font-extrabold! tracking-tight! text-neutral-950!"
                        >
                            Edit Personal Details
                        </Typography>
                    </Box>

                    <Box className="grid grid-cols-1 items-start gap-6 sm:grid-cols-[1fr_140px]">
                        <Box className="flex flex-col gap-4">
                            <Box className="flex flex-col gap-2">
                                <Box className="flex items-center justify-between gap-2">
                                    <label
                                        htmlFor="resume-full-name"
                                        className="text-sm font-semibold text-neutral-800"
                                    >
                                        Full name
                                    </label>
                                    {nameLocked ? (
                                        <Box className="flex items-center gap-2 text-xs text-neutral-500">
                                            <span>Edited by you</span>
                                            <button
                                                type="button"
                                                onClick={
                                                    handleUseFullNameTranslation
                                                }
                                                className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#0f766e] hover:underline"
                                            >
                                                <RefreshCw size={12} />
                                                Use translation
                                            </button>
                                        </Box>
                                    ) : null}
                                </Box>
                                <input
                                    id="resume-full-name"
                                    type="text"
                                    value={resume.fullName}
                                    placeholder="Jane Doe"
                                    onChange={handleFullNameChange}
                                    className={INPUT_CLASS}
                                />
                            </Box>

                            <Box className="flex flex-col gap-2">
                                <Box className="flex items-center justify-between gap-2">
                                    <label
                                        htmlFor="resume-headline"
                                        className="text-sm font-semibold text-neutral-800"
                                    >
                                        Professional title
                                    </label>
                                    {headlineLocked ? (
                                        <Box className="flex items-center gap-2 text-xs text-neutral-500">
                                            <span>Edited by you</span>
                                            <button
                                                type="button"
                                                onClick={
                                                    handleUseHeadlineTranslation
                                                }
                                                className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#0f766e] hover:underline"
                                            >
                                                <RefreshCw size={12} />
                                                Use translation
                                            </button>
                                        </Box>
                                    ) : null}
                                </Box>
                                <input
                                    id="resume-headline"
                                    type="text"
                                    value={resume.headline}
                                    placeholder="Software Engineer"
                                    onChange={handleHeadlineChange}
                                    className={INPUT_CLASS}
                                />
                            </Box>
                        </Box>

                        <Box className="flex flex-col items-center gap-2">
                            <span className="text-sm font-semibold text-neutral-800">
                                Photo
                            </span>
                            <button
                                type="button"
                                aria-label="Upload profile photo"
                                onClick={handleTriggerFileInput}
                                className="flex h-30 w-30 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-[#f1f5f9] text-neutral-400 transition-colors hover:bg-[#e2e8f0] hover:text-neutral-700"
                            >
                                {resume.photoUrl ? (
                                    <img
                                        src={resume.photoUrl}
                                        alt=""
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <Camera size={30} />
                                )}
                            </button>
                            <input
                                ref={fileRef}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleFileChange}
                            />
                        </Box>
                    </Box>

                    <Box className="flex flex-col gap-4">
                        {details.map((detail, index) => {
                            const meta = getPersonalDetailMeta(detail.type);
                            const linkKey = `${detail.type}-${index}`;
                            const isLinkVisible =
                                Boolean(openLinks[linkKey]) ||
                                Boolean(detail.url);

                            return (
                                <Box
                                    key={linkKey}
                                    draggable
                                    onDragStart={() => setDraggedIndex(index)}
                                    onDragOver={handleDragOver}
                                    onDrop={() => handleDropDetail(index)}
                                    onDragEnd={handleDragEnd}
                                    className="group flex flex-col gap-2"
                                >
                                    <Box className="flex items-center justify-between gap-2">
                                        <label
                                            htmlFor={`detail-${linkKey}`}
                                            className="text-sm font-semibold text-neutral-800"
                                        >
                                            {meta.label}
                                        </label>

                                        <Tooltip title={`Remove ${meta.label}`}>
                                            <IconButton
                                                size="small"
                                                aria-label={`Remove ${meta.label}`}
                                                onClick={() =>
                                                    handleRemoveDetail(index)
                                                }
                                                className="p-0.5! text-neutral-400! opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 hover:text-red-600!"
                                            >
                                                <Trash2 size={14} />
                                            </IconButton>
                                        </Tooltip>
                                    </Box>

                                    <Box className="flex items-center gap-2">
                                        {detail.type === 'date_of_birth' ? (
                                            <Box className="min-w-0 flex-1">
                                                <DatePicker
                                                    format="MMM D, YYYY"
                                                    openTo="year"
                                                    disableFuture
                                                    value={parseDateOfBirthValue(
                                                        detail.value,
                                                    )}
                                                    onChange={(value) =>
                                                        handleDateOfBirthChange(
                                                            index,
                                                            value,
                                                        )
                                                    }
                                                    slotProps={{
                                                        textField: {
                                                            id: `detail-${linkKey}`,
                                                        },
                                                    }}
                                                />
                                            </Box>
                                        ) : (
                                            <Box className="flex flex-1 items-center gap-2 rounded-xl bg-[#f1f5f9] pr-2 ring-1 ring-transparent transition-all focus-within:bg-white focus-within:ring-neutral-400">
                                                <input
                                                    id={`detail-${linkKey}`}
                                                    type={
                                                        meta.inputType ?? 'text'
                                                    }
                                                    value={detail.value}
                                                    placeholder={
                                                        meta.placeholder
                                                    }
                                                    onChange={(event) =>
                                                        updateDetail(index, {
                                                            value: event.target
                                                                .value,
                                                        })
                                                    }
                                                    className="w-full min-w-0 bg-transparent px-4 py-3 text-[15px] text-neutral-950 outline-none placeholder:text-neutral-400"
                                                />

                                                {meta.linkable ? (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleToggleLink(
                                                                linkKey,
                                                                isLinkVisible,
                                                            )
                                                        }
                                                        className={
                                                            isLinkVisible
                                                                ? 'inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#0f766e] shadow-2xs'
                                                                : 'inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-medium text-neutral-700 shadow-2xs hover:text-neutral-950'
                                                        }
                                                    >
                                                        <Link2 size={14} />
                                                        <span>Link</span>
                                                    </button>
                                                ) : null}
                                            </Box>
                                        )}

                                        <Box
                                            aria-label={`Drag to reorder ${meta.label}`}
                                            title="Drag to reorder"
                                            className="flex h-9 w-9 shrink-0 cursor-grab items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 active:cursor-grabbing"
                                        >
                                            <ArrowUpDown size={16} />
                                        </Box>
                                    </Box>

                                    {meta.linkable && isLinkVisible ? (
                                        <Box className="pr-10">
                                            <input
                                                type="url"
                                                value={detail.url ?? ''}
                                                placeholder="Custom link URL (https://…)"
                                                onChange={(event) =>
                                                    updateDetail(index, {
                                                        url:
                                                            event.target
                                                                .value || null,
                                                    })
                                                }
                                                className={INPUT_CLASS}
                                            />
                                        </Box>
                                    ) : null}
                                </Box>
                            );
                        })}
                    </Box>

                    {visibleAddChips.length > 0 || availableMore.length > 0 ? (
                        <Box className="flex flex-col gap-4 border-t border-neutral-100 pt-4">
                            <Typography className="text-[15px]! font-bold! text-neutral-950!">
                                Add details
                            </Typography>
                            <Box className="flex flex-wrap items-center gap-2">
                                {visibleAddChips.map((chip) => (
                                    <button
                                        key={chip.type}
                                        type="button"
                                        onClick={() =>
                                            handleAddDetail(chip.type)
                                        }
                                        className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#f1f5f9] px-4 py-2 text-sm font-medium text-neutral-800 transition-colors hover:bg-[#e2e8f0] hover:text-neutral-950"
                                    >
                                        <Plus size={14} />
                                        <span>{chip.label}</span>
                                    </button>
                                ))}

                                {availableMore.length > 0 ? (
                                    <button
                                        type="button"
                                        onClick={handleToggleMoreDetails}
                                        className="inline-flex cursor-pointer items-center rounded-xl border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-neutral-900 transition-colors hover:border-neutral-400 hover:bg-neutral-50"
                                    >
                                        {showMoreDetails
                                            ? 'Show Less'
                                            : 'Show More'}
                                    </button>
                                ) : null}
                            </Box>
                        </Box>
                    ) : null}
                </CardContent>
            </Card>

            <Card className="rounded-2xl! bg-white! shadow-xs! ring-1 ring-black/6">
                <CardContent className="p-4!">
                    <Button
                        variant="contained"
                        fullWidth
                        onClick={onDone}
                        startIcon={<Check size={18} />}
                        className="rounded-xl! bg-linear-to-r from-[#0d9488] to-[#0284c7] py-4! text-base! font-semibold! text-white! shadow-sm!"
                    >
                        Done
                    </Button>
                </CardContent>
            </Card>

            <Card className="rounded-2xl! bg-white! shadow-xs! ring-1 ring-black/6">
                <CardContent className="p-0!">
                    <button
                        type="button"
                        onClick={handleToggleCustomize}
                        className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-4 text-left"
                    >
                        <Box className="flex items-center gap-2 text-neutral-900">
                            <SlidersHorizontal size={17} />
                            <Typography className="text-[15px]! font-bold! text-neutral-950!">
                                {customizeOpen
                                    ? 'Hide customizations for this section'
                                    : 'Show customizations for this section'}
                            </Typography>
                        </Box>
                        {customizeOpen ? (
                            <ChevronUp size={18} className="text-neutral-500" />
                        ) : (
                            <ChevronDown
                                size={18}
                                className="text-neutral-500"
                            />
                        )}
                    </button>

                    {customizeOpen ? (
                        <Box className="flex flex-col gap-4 border-t border-neutral-100 px-6 pt-4 pb-6">
                            <Box className="flex items-center justify-between gap-4">
                                <Typography className="text-[15px]! font-medium! text-neutral-800!">
                                    Header alignment
                                </Typography>
                                <Box className="flex items-center gap-2 rounded-xl bg-[#f1f5f9] p-1">
                                    {ALIGN_OPTIONS.map((option) => {
                                        const AlignIcon = option.icon;
                                        const active =
                                            headerAlign === option.value;

                                        return (
                                            <button
                                                key={option.value}
                                                type="button"
                                                aria-label={`Align header ${option.value}`}
                                                onClick={() =>
                                                    updateTheme({
                                                        headerAlign:
                                                            option.value,
                                                    })
                                                }
                                                className={
                                                    active
                                                        ? 'cursor-pointer rounded-lg bg-white p-2 text-neutral-900 shadow-2xs'
                                                        : 'cursor-pointer rounded-lg p-2 text-neutral-500 hover:text-neutral-800'
                                                }
                                            >
                                                <AlignIcon size={15} />
                                            </button>
                                        );
                                    })}
                                </Box>
                            </Box>

                            <Box className="flex items-center justify-between gap-4">
                                <Typography className="text-[15px]! font-medium! text-neutral-800!">
                                    Show photo on resume
                                </Typography>
                                <Switch
                                    size="small"
                                    checked={showPhoto}
                                    onChange={handleToggleShowPhoto}
                                />
                            </Box>

                            <Box className="flex items-center justify-between gap-4">
                                <Typography className="text-[15px]! font-medium! text-neutral-800!">
                                    Show detail icons
                                </Typography>
                                <Switch
                                    size="small"
                                    checked={showContactIcons}
                                    onChange={handleToggleShowIcons}
                                />
                            </Box>
                        </Box>
                    ) : null}
                </CardContent>
            </Card>
        </Box>
    );
};
