import {
    Box,
    Button,
    Card,
    CardContent,
    Dialog,
    DialogContent,
    IconButton,
    Tooltip,
    Typography,
} from '@mui/material';
import {
    ChevronDown,
    ChevronUp,
    Eye,
    EyeOff,
    GripVertical,
    Pencil,
    Plus,
    RefreshCw,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { DialogHeader } from '@/components/dialog-header';
import { ResumeSectionType } from '@/enums/resume-section-type';
import { useDialog } from '@/hooks/use-dialog';
import type { ResumeDocument, ResumeSection } from '@/types/resume';
import { formatEntrySubtitle, stripHtml } from '@/utils/resume-format';
import { getSectionUiMeta } from '@/utils/section-meta';

interface SectionListProps {
    resume: ResumeDocument;
    expandedId: string | null;
    onToggleExpand: (sectionId: string) => void;
    onEditEntry: (sectionId: string, entryId: string) => void;
    onAddEntry: (section: ResumeSection) => void;
    onAddSection: (type: string) => void;
    onSaveSection: (section: ResumeSection) => void;
    onDeleteSection: (sectionId: string) => void;
    onReorderSections: (ids: string[]) => void;
    onUseTranslation: (sectionId: string, field: string) => void;
}

export const SectionList = ({
    resume,
    expandedId,
    onToggleExpand,
    onEditEntry,
    onAddEntry,
    onAddSection,
    onSaveSection,
    onDeleteSection,
    onReorderSections,
    onUseTranslation,
}: SectionListProps) => {
    const [editingHeadingId, setEditingHeadingId] = useState<string | null>(
        null,
    );
    const addDialog = useDialog();
    const [draggedSectionId, setDraggedSectionId] = useState<string | null>(
        null,
    );
    const [draggedEntry, setDraggedEntry] = useState<{
        sectionId: string;
        entryId: string;
    } | null>(null);

    const isNonMaster = resume.activeLocale !== resume.masterLocale;

    const handleDragOver = (event: React.DragEvent) => {
        event.preventDefault();
    };

    const handleSectionDragEnd = () => {
        setDraggedSectionId(null);
    };

    const handleEntryDragEnd = () => {
        setDraggedEntry(null);
    };

    const handleHeadingBlur = () => {
        setEditingHeadingId(null);
    };

    const handleHeadingKeyDown = (
        event: React.KeyboardEvent<HTMLInputElement>,
    ) => {
        if (event.key === 'Enter' || event.key === 'Escape') {
            setEditingHeadingId(null);
        }
    };

    const handlePreventMouseDown = (
        event: React.MouseEvent<HTMLButtonElement>,
    ) => {
        event.preventDefault();
    };

    const handleSelectSectionType = (type: string) => {
        addDialog.closeDialog();
        onAddSection(type);
    };

    const handleSectionDrop = (targetSectionId: string) => {
        if (draggedSectionId === null || draggedSectionId === targetSectionId) {
            setDraggedSectionId(null);

            return;
        }

        const ids = resume.sections.map((item) => item.id);
        const from = ids.indexOf(draggedSectionId);
        const to = ids.indexOf(targetSectionId);

        if (from >= 0 && to >= 0) {
            const withoutMoved = ids.toSpliced(from, 1);
            const nextIds = withoutMoved.toSpliced(to, 0, draggedSectionId);
            onReorderSections(nextIds);
        }

        setDraggedSectionId(null);
    };

    const handleEntryDrop = (section: ResumeSection, targetEntryId: string) => {
        if (
            !draggedEntry ||
            draggedEntry.sectionId !== section.id ||
            draggedEntry.entryId === targetEntryId
        ) {
            setDraggedEntry(null);

            return;
        }

        const from = section.entries.findIndex(
            (item) => item.id === draggedEntry.entryId,
        );
        const to = section.entries.findIndex(
            (item) => item.id === targetEntryId,
        );

        if (from >= 0 && to >= 0) {
            const moved = section.entries[from];

            if (moved) {
                const withoutMoved = section.entries.toSpliced(from, 1);
                const reordered = withoutMoved.toSpliced(to, 0, moved);
                onSaveSection({
                    ...section,
                    entries: reordered.map((item, position) => ({
                        ...item,
                        position,
                    })),
                });
            }
        }

        setDraggedEntry(null);
    };

    return (
        <Box className="flex flex-col gap-4">
            {resume.sections.map((section) => {
                const isExpanded = expandedId === section.id;
                const meta = getSectionUiMeta(section.type);
                const Icon = meta.icon;
                const isEditingHeading = editingHeadingId === section.id;
                const headingLocked =
                    isNonMaster &&
                    Boolean(section.translation.sync.heading?.locked);
                const profileSnippet = stripHtml(section.translation.body);
                const isProfile = section.type === ResumeSectionType.PROFILE;

                return (
                    <Card
                        key={section.id}
                        draggable
                        onDragStart={() => setDraggedSectionId(section.id)}
                        onDragOver={handleDragOver}
                        onDrop={() => handleSectionDrop(section.id)}
                        onDragEnd={handleSectionDragEnd}
                        className="rounded-2xl! bg-white! shadow-xs! ring-1 ring-black/6 transition-shadow hover:shadow-sm!"
                    >
                        <CardContent className="p-0!">
                            <Box className="flex items-center gap-2 px-6 py-4">
                                <Box className="cursor-grab text-neutral-300 hover:text-neutral-600">
                                    <GripVertical size={18} />
                                </Box>

                                <button
                                    type="button"
                                    onClick={() => onToggleExpand(section.id)}
                                    className="flex flex-1 cursor-pointer items-center justify-between gap-2 text-left"
                                >
                                    <Box className="flex min-w-0 items-center gap-4">
                                        <Icon
                                            size={20}
                                            className={
                                                section.visible
                                                    ? 'shrink-0 text-neutral-900'
                                                    : 'shrink-0 text-neutral-400'
                                            }
                                        />
                                        <Typography
                                            className={
                                                section.visible
                                                    ? 'truncate text-[17px]! font-bold! text-neutral-950!'
                                                    : 'truncate text-[17px]! font-bold! text-neutral-400! line-through!'
                                            }
                                        >
                                            {section.translation.heading ||
                                                section.type}
                                        </Typography>
                                    </Box>

                                    <Box className="flex items-center gap-2 text-neutral-500">
                                        {!isProfile &&
                                        section.entries.length > 0 ? (
                                            <span className="text-sm font-semibold text-neutral-500">
                                                {section.entries.length}
                                            </span>
                                        ) : null}
                                        {isExpanded ? (
                                            <ChevronUp size={20} />
                                        ) : (
                                            <ChevronDown size={20} />
                                        )}
                                    </Box>
                                </button>
                            </Box>

                            {isExpanded ? (
                                <Box className="flex flex-col gap-4 border-t border-neutral-100 px-4 pt-4 pb-4">
                                    <Box className="flex flex-wrap items-center justify-between gap-2">
                                        {isEditingHeading ? (
                                            <Box className="flex flex-1 flex-col gap-2">
                                                <input
                                                    type="text"
                                                    autoFocus
                                                    value={
                                                        section.translation
                                                            .heading
                                                    }
                                                    onChange={(event) =>
                                                        onSaveSection({
                                                            ...section,
                                                            translation: {
                                                                ...section.translation,
                                                                heading:
                                                                    event.target
                                                                        .value,
                                                            },
                                                        })
                                                    }
                                                    onBlur={handleHeadingBlur}
                                                    onKeyDown={
                                                        handleHeadingKeyDown
                                                    }
                                                    className="w-full rounded-lg bg-[#f4f4f6] px-4 py-2 text-sm font-semibold text-neutral-900 ring-1 ring-neutral-300 outline-none"
                                                />
                                                {headingLocked ? (
                                                    <Box className="flex items-center gap-2 text-xs text-neutral-500">
                                                        <span>
                                                            Edited by you
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onMouseDown={
                                                                handlePreventMouseDown
                                                            }
                                                            onClick={() =>
                                                                onUseTranslation(
                                                                    section.id,
                                                                    'heading',
                                                                )
                                                            }
                                                            className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#d61f69] hover:underline"
                                                        >
                                                            <RefreshCw
                                                                size={12}
                                                            />
                                                            Use translation
                                                        </button>
                                                    </Box>
                                                ) : null}
                                            </Box>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setEditingHeadingId(
                                                        section.id,
                                                    )
                                                }
                                                className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-xs font-medium text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
                                            >
                                                <Pencil size={13} />
                                                <span>Edit Heading</span>
                                            </button>
                                        )}

                                        <Box className="flex items-center gap-2">
                                            <Tooltip
                                                title={
                                                    section.visible
                                                        ? 'Hide section on resume'
                                                        : 'Show section on resume'
                                                }
                                            >
                                                <IconButton
                                                    size="small"
                                                    aria-label="Toggle section visibility"
                                                    onClick={() =>
                                                        onSaveSection({
                                                            ...section,
                                                            visible:
                                                                !section.visible,
                                                        })
                                                    }
                                                    className="rounded-lg! p-2! text-neutral-500!"
                                                >
                                                    {section.visible ? (
                                                        <Eye size={16} />
                                                    ) : (
                                                        <EyeOff size={16} />
                                                    )}
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Delete section">
                                                <IconButton
                                                    size="small"
                                                    aria-label="Delete section"
                                                    onClick={() =>
                                                        onDeleteSection(
                                                            section.id,
                                                        )
                                                    }
                                                    className="rounded-lg! p-2! text-neutral-500! hover:text-red-600!"
                                                >
                                                    <Trash2 size={16} />
                                                </IconButton>
                                            </Tooltip>
                                        </Box>
                                    </Box>

                                    {isProfile ? (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                onEditEntry(
                                                    section.id,
                                                    ResumeSectionType.PROFILE,
                                                )
                                            }
                                            className="w-full cursor-pointer rounded-xl bg-[#f7f7f9] p-4 text-left transition-colors hover:bg-[#efeff3]"
                                        >
                                            <Typography className="line-clamp-3 text-[15px]! text-neutral-800!">
                                                {profileSnippet ||
                                                    'Click to write your professional summary…'}
                                            </Typography>
                                        </button>
                                    ) : (
                                        <Box className="flex flex-col gap-2">
                                            {section.entries.map((entry) => {
                                                const words =
                                                    section.translation.entries.find(
                                                        (item) =>
                                                            item.id ===
                                                            entry.id,
                                                    );
                                                const subtitle =
                                                    formatEntrySubtitle(
                                                        entry,
                                                        words,
                                                    );

                                                return (
                                                    <Box
                                                        key={entry.id}
                                                        draggable
                                                        onDragStart={(
                                                            event,
                                                        ) => {
                                                            event.stopPropagation();
                                                            setDraggedEntry({
                                                                sectionId:
                                                                    section.id,
                                                                entryId:
                                                                    entry.id,
                                                            });
                                                        }}
                                                        onDragOver={(event) => {
                                                            event.preventDefault();
                                                            event.stopPropagation();
                                                        }}
                                                        onDrop={(event) => {
                                                            event.stopPropagation();
                                                            handleEntryDrop(
                                                                section,
                                                                entry.id,
                                                            );
                                                        }}
                                                        onDragEnd={
                                                            handleEntryDragEnd
                                                        }
                                                        className="flex items-center gap-2 rounded-xl border border-neutral-100 bg-[#fafafa] px-4 py-2 transition-colors hover:border-neutral-200 hover:bg-[#f3f3f6]"
                                                    >
                                                        <Box className="cursor-grab text-neutral-300 hover:text-neutral-600">
                                                            <GripVertical
                                                                size={16}
                                                            />
                                                        </Box>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                onEditEntry(
                                                                    section.id,
                                                                    entry.id,
                                                                )
                                                            }
                                                            className="min-w-0 flex-1 cursor-pointer text-left"
                                                        >
                                                            <Typography
                                                                className={
                                                                    entry.visible
                                                                        ? 'truncate text-[15px]! font-semibold! text-neutral-950!'
                                                                        : 'truncate text-[15px]! font-semibold! text-neutral-400! line-through!'
                                                                }
                                                            >
                                                                {words?.title ||
                                                                    words?.organization ||
                                                                    'Untitled entry'}
                                                            </Typography>
                                                            {subtitle ? (
                                                                <Typography className="truncate text-[13px]! text-neutral-600!">
                                                                    {subtitle}
                                                                </Typography>
                                                            ) : null}
                                                        </button>

                                                        <IconButton
                                                            size="small"
                                                            aria-label={
                                                                entry.visible
                                                                    ? 'Hide entry'
                                                                    : 'Show entry'
                                                            }
                                                            onClick={() =>
                                                                onSaveSection({
                                                                    ...section,
                                                                    entries:
                                                                        section.entries.map(
                                                                            (
                                                                                item,
                                                                            ) =>
                                                                                item.id ===
                                                                                entry.id
                                                                                    ? {
                                                                                          ...item,
                                                                                          visible:
                                                                                              !item.visible,
                                                                                      }
                                                                                    : item,
                                                                        ),
                                                                })
                                                            }
                                                            className="rounded-lg! p-2! text-neutral-400! hover:text-neutral-700!"
                                                        >
                                                            {entry.visible ? (
                                                                <Eye
                                                                    size={15}
                                                                />
                                                            ) : (
                                                                <EyeOff
                                                                    size={15}
                                                                />
                                                            )}
                                                        </IconButton>
                                                    </Box>
                                                );
                                            })}

                                            <Box className="flex justify-center pt-2">
                                                <Button
                                                    variant="outlined"
                                                    onClick={() =>
                                                        onAddEntry(section)
                                                    }
                                                    startIcon={
                                                        <Plus size={18} />
                                                    }
                                                    className="rounded-full! border-neutral-200! px-6! py-2! text-sm! font-semibold! text-neutral-800! hover:border-neutral-300! hover:bg-neutral-50!"
                                                >
                                                    Add Entry
                                                </Button>
                                            </Box>
                                        </Box>
                                    )}
                                </Box>
                            ) : null}
                        </CardContent>
                    </Card>
                );
            })}

            <Box className="flex justify-center py-2">
                <Button
                    variant="contained"
                    onClick={addDialog.openDialog}
                    startIcon={<Plus size={18} />}
                    className="rounded-full! bg-linear-to-r from-[#ec1c79] to-[#ff6b57] px-8! py-4! text-base! font-semibold! text-white! shadow-sm!"
                >
                    Add Content
                </Button>
            </Box>

            <Dialog
                open={addDialog.isOpen}
                onClose={addDialog.closeDialog}
                maxWidth="md"
                fullWidth
                slotProps={{
                    paper: {
                        className: 'rounded-2xl!',
                    },
                }}
            >
                <DialogHeader
                    title="Add Content"
                    onClose={addDialog.closeDialog}
                />
                <DialogContent className="grid grid-cols-1 gap-4 pt-2! pb-6! sm:grid-cols-2 md:grid-cols-3">
                    {resume.sectionTypes.map((type) => {
                        const meta = getSectionUiMeta(type.value);
                        const Icon = meta.icon;

                        return (
                            <button
                                key={type.value}
                                type="button"
                                onClick={() =>
                                    handleSelectSectionType(type.value)
                                }
                                className="flex cursor-pointer flex-col items-start gap-2 rounded-xl border border-neutral-200 bg-white p-4 text-left transition-all hover:border-[#ec1c79] hover:bg-[#fdf2f6]/40"
                            >
                                <Box className="flex items-center gap-2 text-neutral-950">
                                    <Icon size={19} />
                                    <span className="text-[15px] font-bold">
                                        {type.label}
                                    </span>
                                </Box>
                                <Typography className="text-[13px]! leading-relaxed! text-neutral-600!">
                                    {meta.summary}
                                </Typography>
                            </button>
                        );
                    })}
                </DialogContent>
            </Dialog>
        </Box>
    );
};
