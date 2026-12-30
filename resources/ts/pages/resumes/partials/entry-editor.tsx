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
    Check,
    ChevronDown,
    ChevronUp,
    Eye,
    EyeOff,
    Link2,
    RefreshCw,
    SlidersHorizontal,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { RichText } from '@/components/resume/rich-text';
import { ResumeSectionType } from '@/enums/resume-section-type';
import { dayjs } from '@/lib/dayjs';
import type {
    EntryHeaderOrder,
    EntryLayout,
    ResumeDocument,
    ResumeSection,
    SharedEntry,
    Wording,
} from '@/types/resume';
import { getSectionUiMeta } from '@/utils/section-meta';

interface EntryEditorProps {
    resume: ResumeDocument;
    section: ResumeSection;
    entryId: string;
    onSaveSection: (section: ResumeSection) => void;
    onUseTranslation: (sectionId: string, field: string) => void;
    onDone: () => void;
}

const INPUT_CLASS =
    'w-full rounded-xl bg-[#f1f5f9] px-4 py-3 text-[15px] text-neutral-950 outline-none ring-1 ring-transparent transition-all placeholder:text-neutral-400 focus:bg-white focus:ring-neutral-400';

const parseMonthValue = (value: string | null | undefined): Dayjs | null => {
    if (!value) {
        return null;
    }

    const parsed = dayjs(value.length === 7 ? `${value}-01` : value);

    return parsed.isValid() ? parsed : null;
};

const SKILL_LEVELS = [
    'Beginner',
    'Intermediate',
    'Advanced',
    'Expert',
    'Native',
];

const ALIGN_OPTIONS = [
    { value: 'left', icon: AlignLeft },
    { value: 'center', icon: AlignCenter },
    { value: 'right', icon: AlignRight },
] as const;

const SECTION_LAYOUT_OPTIONS: Array<{
    value: EntryLayout | 'inherit';
    label: string;
}> = [
    { value: 'inherit', label: 'Default' },
    { value: 'left-column', label: 'Left col' },
    { value: 'right-aligned', label: 'Right' },
    { value: 'two-row', label: '2 rows' },
    { value: 'stacked', label: 'Stacked' },
];

const SECTION_ORDER_OPTIONS: Array<{
    value: EntryHeaderOrder | 'inherit';
    label: string;
}> = [
    { value: 'inherit', label: 'Default' },
    { value: 'title-first', label: 'Title first' },
    { value: 'org-first', label: 'Org first' },
];

export const EntryEditor = ({
    resume,
    section,
    entryId,
    onSaveSection,
    onUseTranslation,
    onDone,
}: EntryEditorProps) => {
    const entry = section.entries.find((item) => item.id === entryId);
    const words = section.translation.entries.find(
        (item) => item.id === entryId,
    );
    const typeMeta = resume.sectionTypes.find(
        (item) => item.value === section.type,
    );
    const uiMeta = getSectionUiMeta(section.type);

    const [showLinkInput, setShowLinkInput] = useState(Boolean(entry?.url));
    const [customizeOpen, setCustomizeOpen] = useState(false);

    const isProfile = section.type === ResumeSectionType.PROFILE;
    const isNonMaster = resume.activeLocale !== resume.masterLocale;
    const isGridSection =
        section.type === ResumeSectionType.SKILLS ||
        section.type === ResumeSectionType.LANGUAGES ||
        section.type === ResumeSectionType.INTERESTS;

    const isLocked = (field: string): boolean =>
        isNonMaster && Boolean(section.translation.sync[field]?.locked);

    const updateWords = (patch: Partial<Wording>) => {
        const nextEntries = section.translation.entries.map((item) =>
            item.id === entryId ? { ...item, ...patch } : item,
        );

        onSaveSection({
            ...section,
            translation: {
                ...section.translation,
                entries: nextEntries,
            },
        });
    };

    const updateShared = (patch: Partial<SharedEntry>) => {
        onSaveSection({
            ...section,
            entries: section.entries.map((item) =>
                item.id === entryId ? { ...item, ...patch } : item,
            ),
        });
    };

    const handleToggleVisibility = () => {
        if (!entry) {
            return;
        }

        updateShared({ visible: !entry.visible });
    };

    const handleDeleteEntry = () => {
        onSaveSection({
            ...section,
            entries: section.entries.filter((item) => item.id !== entryId),
            translation: {
                ...section.translation,
                entries: section.translation.entries.filter(
                    (item) => item.id !== entryId,
                ),
            },
        });
        onDone();
    };

    const handleProfileHeadingChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        onSaveSection({
            ...section,
            translation: {
                ...section.translation,
                heading: event.target.value,
            },
        });
    };

    const handleProfileBodyChange = (html: string) => {
        onSaveSection({
            ...section,
            translation: {
                ...section.translation,
                body: html,
            },
        });
    };

    const handleTitleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        updateWords({ title: event.target.value });
    };

    const handleLevelChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        updateShared({ level: event.target.value || null });
    };

    const handleOrganizationChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        updateWords({ organization: event.target.value });
    };

    const handleToggleLinkInput = () => {
        setShowLinkInput((open) => !open);
    };

    const handleUrlChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        updateShared({ url: event.target.value || null });
    };

    const handleStartDateChange = (value: Dayjs | null) => {
        if (!value) {
            updateShared({ startDate: null });

            return;
        }

        if (value.isValid()) {
            updateShared({ startDate: value.format('YYYY-MM') });
        }
    };

    const handleEndDateChange = (value: Dayjs | null) => {
        if (!value) {
            updateShared({ endDate: null });

            return;
        }

        if (value.isValid()) {
            updateShared({ endDate: value.format('YYYY-MM') });
        }
    };

    const handleIsCurrentChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        updateShared({
            isCurrent: event.target.checked,
            endDate: event.target.checked ? null : (entry?.endDate ?? null),
        });
    };

    const handleLocationChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        updateWords({ location: event.target.value });
    };

    const handleDescriptionChange = (html: string) => {
        updateWords({ description: html });
    };

    const handleToggleCustomize = () => {
        setCustomizeOpen((open) => !open);
    };

    const handleToggleSectionVisible = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        onSaveSection({
            ...section,
            visible: event.target.checked,
        });
    };

    const renderLockBadge = (field: string) => {
        if (!isLocked(field)) {
            return null;
        }

        return (
            <Box className="flex items-center gap-2 text-xs text-neutral-500">
                <span>Edited by you</span>
                <button
                    type="button"
                    onClick={() => onUseTranslation(section.id, field)}
                    className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#0f766e] hover:underline"
                >
                    <RefreshCw size={12} />
                    Use translation
                </button>
            </Box>
        );
    };

    const headingAlign = section.style.headingAlign ?? 'left';
    const columns = section.style.columns ?? 4;
    const sectionEntryLayout: EntryLayout | 'inherit' =
        section.style.entryLayout ?? 'inherit';
    const sectionHeaderOrder: EntryHeaderOrder | 'inherit' =
        section.style.entryHeaderOrder ?? 'inherit';

    const handleSelectSectionLayout = (value: EntryLayout | 'inherit') => {
        const nextStyle = { ...section.style };

        if (value === 'inherit') {
            delete nextStyle.entryLayout;
        } else {
            nextStyle.entryLayout = value;
        }

        onSaveSection({ ...section, style: nextStyle });
    };

    const handleSelectSectionOrder = (value: EntryHeaderOrder | 'inherit') => {
        const nextStyle = { ...section.style };

        if (value === 'inherit') {
            delete nextStyle.entryHeaderOrder;
        } else {
            nextStyle.entryHeaderOrder = value;
        }

        onSaveSection({ ...section, style: nextStyle });
    };

    return (
        <Box className="flex flex-col gap-4">
            <Card className="rounded-2xl! bg-white! shadow-xs! ring-1 ring-black/6">
                <CardContent className="flex flex-col gap-6 p-6!">
                    <Box className="flex items-center justify-between gap-4 border-b border-neutral-100 pb-4">
                        <Box className="flex min-w-0 items-center gap-2">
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
                                {isProfile ? 'Edit Profile' : 'Edit Entry'}
                            </Typography>
                        </Box>

                        {!isProfile && entry ? (
                            <Box className="flex items-center gap-2">
                                <Tooltip
                                    title={
                                        entry.visible
                                            ? 'Hide entry on resume'
                                            : 'Show entry on resume'
                                    }
                                >
                                    <IconButton
                                        size="small"
                                        aria-label="Toggle entry visibility"
                                        onClick={handleToggleVisibility}
                                        className="rounded-xl! bg-[#f1f5f9]! p-2! text-neutral-700!"
                                    >
                                        {entry.visible ? (
                                            <Eye size={16} />
                                        ) : (
                                            <EyeOff size={16} />
                                        )}
                                    </IconButton>
                                </Tooltip>
                                <Tooltip title="Delete entry">
                                    <IconButton
                                        size="small"
                                        aria-label="Delete entry"
                                        onClick={handleDeleteEntry}
                                        className="rounded-xl! bg-[#f1f5f9]! p-2! text-neutral-700! hover:text-red-600!"
                                    >
                                        <Trash2 size={16} />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        ) : null}
                    </Box>

                    {isProfile ? (
                        <>
                            <Box className="flex flex-col gap-2">
                                <Box className="flex items-center justify-between gap-2">
                                    <label
                                        htmlFor="profile-heading"
                                        className="text-sm font-semibold text-neutral-800"
                                    >
                                        Heading
                                    </label>
                                    {renderLockBadge('heading')}
                                </Box>
                                <input
                                    id="profile-heading"
                                    type="text"
                                    value={section.translation.heading}
                                    onChange={handleProfileHeadingChange}
                                    className={INPUT_CLASS}
                                />
                            </Box>

                            <Box className="flex flex-col gap-2">
                                <Box className="flex items-center justify-between gap-2">
                                    <span className="text-sm font-semibold text-neutral-800">
                                        Summary
                                    </span>
                                    {renderLockBadge('body')}
                                </Box>
                                <RichText
                                    value={section.translation.body}
                                    placeholder={uiMeta.descriptionPlaceholder}
                                    onChange={handleProfileBodyChange}
                                />
                            </Box>
                        </>
                    ) : (
                        <>
                            <Box className="flex flex-col gap-2">
                                <Box className="flex items-center justify-between gap-2">
                                    <label
                                        htmlFor="entry-title"
                                        className="text-sm font-semibold text-neutral-800"
                                    >
                                        {uiMeta.titleLabel}
                                    </label>
                                    {renderLockBadge(
                                        `entries.${entryId}.title`,
                                    )}
                                </Box>
                                <input
                                    id="entry-title"
                                    type="text"
                                    value={words?.title ?? ''}
                                    placeholder={`Enter ${uiMeta.titleLabel.toLowerCase()}`}
                                    onChange={handleTitleChange}
                                    className={INPUT_CLASS}
                                />
                            </Box>

                            {typeMeta?.usesLevel ? (
                                <Box className="flex flex-col gap-2">
                                    <label
                                        htmlFor="entry-level"
                                        className="text-sm font-semibold text-neutral-800"
                                    >
                                        Level
                                    </label>
                                    <select
                                        id="entry-level"
                                        value={entry?.level ?? ''}
                                        onChange={handleLevelChange}
                                        className={INPUT_CLASS}
                                    >
                                        <option value="">No level</option>
                                        {SKILL_LEVELS.map((level) => (
                                            <option key={level} value={level}>
                                                {level}
                                            </option>
                                        ))}
                                    </select>
                                </Box>
                            ) : null}

                            {typeMeta?.usesDescription ? (
                                <Box className="flex flex-col gap-2">
                                    <Box className="flex items-center justify-between gap-2">
                                        <label
                                            htmlFor="entry-organization"
                                            className="text-sm font-semibold text-neutral-800"
                                        >
                                            {uiMeta.organizationLabel}
                                        </label>
                                        {renderLockBadge(
                                            `entries.${entryId}.organization`,
                                        )}
                                    </Box>
                                    <Box className="flex items-center gap-2 rounded-xl bg-[#f1f5f9] pr-2 ring-1 ring-transparent focus-within:bg-white focus-within:ring-neutral-400">
                                        <input
                                            id="entry-organization"
                                            type="text"
                                            value={words?.organization ?? ''}
                                            placeholder={`Enter ${uiMeta.organizationLabel.toLowerCase()}`}
                                            onChange={handleOrganizationChange}
                                            className="w-full bg-transparent px-4 py-3 text-[15px] text-neutral-950 outline-none placeholder:text-neutral-400"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleToggleLinkInput}
                                            className={
                                                showLinkInput || entry?.url
                                                    ? 'inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#0f766e] shadow-2xs'
                                                    : 'inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-medium text-neutral-600 shadow-2xs hover:text-neutral-900'
                                            }
                                        >
                                            <Link2 size={13} />
                                            <span>Link</span>
                                        </button>
                                    </Box>

                                    {showLinkInput || entry?.url ? (
                                        <input
                                            type="url"
                                            value={entry?.url ?? ''}
                                            placeholder="https://example.com"
                                            onChange={handleUrlChange}
                                            className={INPUT_CLASS}
                                        />
                                    ) : null}
                                </Box>
                            ) : null}

                            {typeMeta?.usesDates ? (
                                <Box className="flex flex-col gap-4">
                                    <Box className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <Box className="flex flex-col gap-2">
                                            <label
                                                htmlFor="entry-start-date"
                                                className="text-sm font-semibold text-neutral-800"
                                            >
                                                Start Date
                                            </label>
                                            <DatePicker
                                                views={['year', 'month']}
                                                openTo="year"
                                                format="MMM YYYY"
                                                value={parseMonthValue(
                                                    entry?.startDate,
                                                )}
                                                onChange={handleStartDateChange}
                                                slotProps={{
                                                    textField: {
                                                        id: 'entry-start-date',
                                                    },
                                                }}
                                            />
                                        </Box>

                                        <Box className="flex flex-col gap-2">
                                            <label
                                                htmlFor="entry-end-date"
                                                className="text-sm font-semibold text-neutral-800"
                                            >
                                                End Date
                                            </label>
                                            <DatePicker
                                                views={['year', 'month']}
                                                openTo="year"
                                                format="MMM YYYY"
                                                disabled={Boolean(
                                                    entry?.isCurrent,
                                                )}
                                                value={
                                                    entry?.isCurrent
                                                        ? null
                                                        : parseMonthValue(
                                                              entry?.endDate,
                                                          )
                                                }
                                                onChange={handleEndDateChange}
                                                slotProps={{
                                                    textField: {
                                                        id: 'entry-end-date',
                                                    },
                                                }}
                                            />
                                            <label className="flex cursor-pointer items-center gap-2 text-xs text-neutral-600">
                                                <input
                                                    type="checkbox"
                                                    checked={Boolean(
                                                        entry?.isCurrent,
                                                    )}
                                                    onChange={
                                                        handleIsCurrentChange
                                                    }
                                                />
                                                <span>Present</span>
                                            </label>
                                        </Box>
                                    </Box>

                                    <Box className="flex flex-col gap-2">
                                        <Box className="flex items-center justify-between gap-2">
                                            <label
                                                htmlFor="entry-location"
                                                className="text-sm font-semibold text-neutral-800"
                                            >
                                                Location
                                            </label>
                                            {renderLockBadge(
                                                `entries.${entryId}.location`,
                                            )}
                                        </Box>
                                        <input
                                            id="entry-location"
                                            type="text"
                                            value={words?.location ?? ''}
                                            placeholder="City, Country"
                                            onChange={handleLocationChange}
                                            className={INPUT_CLASS}
                                        />
                                    </Box>
                                </Box>
                            ) : null}

                            {typeMeta?.usesDescription ? (
                                <Box className="flex flex-col gap-2">
                                    <Box className="flex items-center justify-between gap-2">
                                        <span className="text-sm font-semibold text-neutral-800">
                                            Description
                                        </span>
                                        {renderLockBadge(
                                            `entries.${entryId}.description`,
                                        )}
                                    </Box>
                                    <RichText
                                        value={words?.description ?? ''}
                                        placeholder={
                                            uiMeta.descriptionPlaceholder
                                        }
                                        onChange={handleDescriptionChange}
                                    />
                                </Box>
                            ) : null}
                        </>
                    )}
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
                                    Show section on resume
                                </Typography>
                                <Switch
                                    size="small"
                                    checked={section.visible}
                                    onChange={handleToggleSectionVisible}
                                />
                            </Box>

                            <Box className="flex items-center justify-between gap-4">
                                <Typography className="text-[15px]! font-medium! text-neutral-800!">
                                    Heading alignment
                                </Typography>
                                <Box className="flex items-center gap-2 rounded-xl bg-[#f1f5f9] p-1">
                                    {ALIGN_OPTIONS.map((option) => {
                                        const AlignIcon = option.icon;
                                        const active =
                                            headingAlign === option.value;

                                        return (
                                            <button
                                                key={option.value}
                                                type="button"
                                                aria-label={`Align ${option.value}`}
                                                onClick={() =>
                                                    onSaveSection({
                                                        ...section,
                                                        style: {
                                                            ...section.style,
                                                            headingAlign:
                                                                option.value,
                                                        },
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

                            {typeMeta?.usesDates ? (
                                <>
                                    <Box className="flex flex-col gap-2">
                                        <Typography className="text-[15px]! font-medium! text-neutral-800!">
                                            Entry layout
                                        </Typography>
                                        <Box className="flex flex-wrap items-center gap-2 rounded-xl bg-[#f1f5f9] p-1">
                                            {SECTION_LAYOUT_OPTIONS.map(
                                                (option) => (
                                                    <button
                                                        key={option.value}
                                                        type="button"
                                                        onClick={() =>
                                                            handleSelectSectionLayout(
                                                                option.value,
                                                            )
                                                        }
                                                        className={
                                                            sectionEntryLayout ===
                                                            option.value
                                                                ? 'flex-1 cursor-pointer rounded-lg bg-white px-2 py-2 text-xs font-semibold text-neutral-900 shadow-2xs'
                                                                : 'flex-1 cursor-pointer rounded-lg px-2 py-2 text-xs font-medium text-neutral-500 hover:text-neutral-800'
                                                        }
                                                    >
                                                        {option.label}
                                                    </button>
                                                ),
                                            )}
                                        </Box>
                                    </Box>

                                    <Box className="flex flex-col gap-2">
                                        <Typography className="text-[15px]! font-medium! text-neutral-800!">
                                            Header order
                                        </Typography>
                                        <Box className="flex items-center gap-2 rounded-xl bg-[#f1f5f9] p-1">
                                            {SECTION_ORDER_OPTIONS.map(
                                                (option) => (
                                                    <button
                                                        key={option.value}
                                                        type="button"
                                                        onClick={() =>
                                                            handleSelectSectionOrder(
                                                                option.value,
                                                            )
                                                        }
                                                        className={
                                                            sectionHeaderOrder ===
                                                            option.value
                                                                ? 'flex-1 cursor-pointer rounded-lg bg-white px-2 py-2 text-xs font-semibold text-neutral-900 shadow-2xs'
                                                                : 'flex-1 cursor-pointer rounded-lg px-2 py-2 text-xs font-medium text-neutral-500 hover:text-neutral-800'
                                                        }
                                                    >
                                                        {option.label}
                                                    </button>
                                                ),
                                            )}
                                        </Box>
                                    </Box>
                                </>
                            ) : null}

                            {isGridSection ? (
                                <Box className="flex items-center justify-between gap-4">
                                    <Typography className="text-[15px]! font-medium! text-neutral-800!">
                                        Columns
                                    </Typography>
                                    <Box className="flex items-center gap-2 rounded-xl bg-[#f1f5f9] p-1">
                                        {[1, 2, 3, 4].map((count) => (
                                            <button
                                                key={count}
                                                type="button"
                                                onClick={() =>
                                                    onSaveSection({
                                                        ...section,
                                                        style: {
                                                            ...section.style,
                                                            columns: count,
                                                        },
                                                    })
                                                }
                                                className={
                                                    columns === count
                                                        ? 'h-7 w-8 cursor-pointer rounded-lg bg-white text-xs font-semibold text-neutral-900 shadow-2xs'
                                                        : 'h-7 w-8 cursor-pointer rounded-lg text-xs font-medium text-neutral-500 hover:text-neutral-800'
                                                }
                                            >
                                                {count}
                                            </button>
                                        ))}
                                    </Box>
                                </Box>
                            ) : null}
                        </Box>
                    ) : null}
                </CardContent>
            </Card>
        </Box>
    );
};
