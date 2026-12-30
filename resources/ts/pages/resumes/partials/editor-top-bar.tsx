import { Link, router } from '@inertiajs/react';
import {
    Box,
    Button,
    Chip,
    Dialog,
    DialogContent,
    Divider,
    IconButton,
    LinearProgress,
    Menu,
    MenuItem,
    Popover,
    Switch,
    Typography,
} from '@mui/material';
import {
    Check,
    ChevronDown,
    Download,
    FileText,
    Globe,
    LayoutGrid,
    Loader2,
    LogOut,
    MoreVertical,
    Plus,
    RefreshCw,
    SlidersHorizontal,
    Trash2,
    X,
} from 'lucide-react';
import { useState } from 'react';
import { route } from 'ziggy-js';
import { DialogHeader } from '@/components/dialog-header';
import { useDialog } from '@/hooks/use-dialog';
import type { ResumeDocument } from '@/types/resume';

export type EditorMode = 'content' | 'customize';

interface EditorTopBarProps {
    resume: ResumeDocument;
    mode: EditorMode;
    saving: boolean;
    downloading: boolean;
    translationStatus: string | null;
    onSelectMode: (mode: EditorMode) => void;
    onChangeTitle: (title: string) => void;
    onToggleAutoSync: (enabled: boolean) => void;
    onSwitchLocale: (locale: string) => void;
    onAddLocale: (locale: string) => void;
    onRemoveLocale: (locale: string) => void;
    onSyncTranslations: () => void;
    onDownload: () => void;
}

const resolveStatusLabel = (syncing: boolean, saving: boolean): string => {
    if (syncing) {
        return 'Translating…';
    }

    if (saving) {
        return 'Saving…';
    }

    return 'Saved';
};

export const EditorTopBar = ({
    resume,
    mode,
    saving,
    downloading,
    translationStatus,
    onSelectMode,
    onChangeTitle,
    onToggleAutoSync,
    onSwitchLocale,
    onAddLocale,
    onRemoveLocale,
    onSyncTranslations,
    onDownload,
}: EditorTopBarProps) => {
    const [localeAnchor, setLocaleAnchor] = useState<HTMLElement | null>(null);
    const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
    const [editingTitle, setEditingTitle] = useState(false);
    const deleteDialog = useDialog();
    const [deleting, setDeleting] = useState(false);

    const syncing = translationStatus !== null;

    const activeLocaleInfo = resume.locales.find(
        (item) => item.locale === resume.activeLocale,
    );
    const staleTotal = resume.locales.reduce(
        (sum, item) => sum + item.staleCount,
        0,
    );
    const addableLocales = resume.availableLocales.filter(
        (item) =>
            !resume.locales.some((current) => current.locale === item.locale),
    );

    const handleSelectContent = () => {
        onSelectMode('content');
    };

    const handleSelectCustomize = () => {
        onSelectMode('customize');
    };

    const handleOpenLocale = (event: React.MouseEvent<HTMLButtonElement>) => {
        setLocaleAnchor(event.currentTarget);
    };

    const handleCloseLocale = () => {
        setLocaleAnchor(null);
    };

    const handleOpenMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
        setMenuAnchor(event.currentTarget);
    };

    const handleCloseMenu = () => {
        setMenuAnchor(null);
    };

    const handleStartEditingTitle = () => {
        setEditingTitle(true);
    };

    const handleFinishEditingTitle = () => {
        setEditingTitle(false);
    };

    const handleTitleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        onChangeTitle(event.target.value);
    };

    const handleTitleKeyDown = (
        event: React.KeyboardEvent<HTMLInputElement>,
    ) => {
        if (event.key === 'Enter' || event.key === 'Escape') {
            setEditingTitle(false);
        }
    };

    const handleSwitchLocaleClick = (locale: string) => {
        handleCloseLocale();
        onSwitchLocale(locale);
    };

    const handleRemoveLocaleClick = (locale: string) => {
        handleCloseLocale();
        onRemoveLocale(locale);
    };

    const handleAddLocaleClick = (locale: string) => {
        handleCloseLocale();
        onAddLocale(locale);
    };

    const handleSyncClick = () => {
        handleCloseLocale();
        onSyncTranslations();
    };

    const handleToggleAutoSyncRow = () => {
        onToggleAutoSync(!resume.autoSyncTranslations);
    };

    const handleToggleAutoSyncSwitch = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        onToggleAutoSync(event.target.checked);
    };

    const handleOpenDeleteDialog = () => {
        handleCloseMenu();
        deleteDialog.openDialog();
    };

    const handleCloseDeleteDialog = () => {
        if (deleting) {
            return;
        }

        deleteDialog.closeDialog();
    };

    const handleDeleteResume = () => {
        setDeleting(true);
        router.delete(route('resumes.destroy', { resume: resume.id }), {
            onFinish: () => {
                setDeleting(false);
                deleteDialog.closeDialog();
            },
        });
    };

    const handleLogout = () => {
        setMenuAnchor(null);
        router.post(route('logout'));
    };

    const modeButtonClass = (active: boolean) =>
        active
            ? 'flex cursor-pointer items-center gap-2 rounded-xl bg-[#f0fdfa] px-4 py-2 text-[15px] font-semibold text-[#0f766e] transition-colors'
            : 'flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-[15px] font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950';

    return (
        <Box
            component="header"
            className="mx-auto w-full max-w-[1440px] px-6 pt-6"
        >
            <Box className="relative overflow-hidden rounded-2xl bg-white shadow-xs ring-1 ring-black/6">
                <Box className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
                    <Box className="flex flex-wrap items-center gap-2">
                        <Link
                            href={route('resumes.index')}
                            className="flex items-center gap-2 rounded-xl px-4 py-2 text-[15px] font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950"
                        >
                            <LayoutGrid size={18} />
                            <span>Overview</span>
                        </Link>

                        <button
                            type="button"
                            onClick={handleSelectContent}
                            className={modeButtonClass(mode === 'content')}
                        >
                            <FileText size={18} />
                            <span>Content</span>
                        </button>

                        <button
                            type="button"
                            onClick={handleSelectCustomize}
                            className={modeButtonClass(mode === 'customize')}
                        >
                            <SlidersHorizontal size={18} />
                            <span>Customize</span>
                        </button>
                    </Box>

                    <Box className="flex flex-wrap items-center gap-2">
                        <Typography className="hidden px-2 text-sm! font-medium! text-neutral-500! md:block">
                            {resolveStatusLabel(syncing, saving)}
                        </Typography>

                        <button
                            type="button"
                            disabled={syncing}
                            onClick={handleOpenLocale}
                            className={
                                syncing
                                    ? 'flex cursor-wait items-center gap-2 rounded-xl bg-[#f0fdfa] px-4 py-2 text-[15px] font-semibold text-[#0f766e]'
                                    : 'flex cursor-pointer items-center gap-2 rounded-xl bg-[#f1f5f9] px-4 py-2 text-[15px] font-medium text-neutral-900 transition-colors hover:bg-[#e2e8f0]'
                            }
                        >
                            {syncing ? (
                                <Loader2
                                    size={17}
                                    className="animate-spin text-[#0f766e]"
                                />
                            ) : (
                                <Globe size={17} className="text-neutral-600" />
                            )}
                            <span>
                                {translationStatus ??
                                    activeLocaleInfo?.label ??
                                    resume.activeLocale}
                            </span>
                            {!syncing && activeLocaleInfo?.isMaster ? (
                                <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-neutral-700 uppercase">
                                    Master
                                </span>
                            ) : null}
                            {!syncing && staleTotal > 0 ? (
                                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">
                                    {staleTotal}
                                </span>
                            ) : null}
                            {!syncing ? (
                                <ChevronDown
                                    size={15}
                                    className="text-neutral-600"
                                />
                            ) : null}
                        </button>

                        {editingTitle ? (
                            <input
                                type="text"
                                autoFocus
                                value={resume.title}
                                onChange={handleTitleChange}
                                onBlur={handleFinishEditingTitle}
                                onKeyDown={handleTitleKeyDown}
                                aria-label="Resume title"
                                className="w-52 rounded-xl border border-neutral-300 bg-white px-4 py-2 text-[15px] font-semibold text-neutral-950 outline-none focus:border-neutral-500"
                            />
                        ) : (
                            <button
                                type="button"
                                onClick={handleStartEditingTitle}
                                className="flex max-w-56 cursor-pointer items-center gap-2 rounded-xl bg-[#f1f5f9] px-4 py-2 text-[15px] font-medium text-neutral-900 transition-colors hover:bg-[#e2e8f0]"
                            >
                                <span className="truncate">{resume.title}</span>
                                <ChevronDown
                                    size={15}
                                    className="shrink-0 text-neutral-600"
                                />
                            </button>
                        )}

                        <Button
                            variant="contained"
                            disabled={downloading}
                            onClick={onDownload}
                            startIcon={
                                downloading ? (
                                    <Loader2
                                        size={18}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <Download size={18} />
                                )
                            }
                            className="rounded-xl! bg-[#0f172a]! px-6! py-2! text-[15px]! font-semibold! text-white! shadow-none! hover:bg-[#1e293b]!"
                        >
                            {downloading ? 'Downloading…' : 'Download'}
                        </Button>

                        <IconButton
                            aria-label="More resume options"
                            onClick={handleOpenMenu}
                            className="rounded-xl! border! border-neutral-200! p-2! text-neutral-800!"
                        >
                            <MoreVertical size={18} />
                        </IconButton>
                    </Box>
                </Box>

                {syncing ? (
                    <LinearProgress
                        aria-label={translationStatus ?? 'Translating'}
                        className="h-0.5! bg-[#ccfbf1]! [&_.MuiLinearProgress-bar]:bg-[#0f766e]!"
                    />
                ) : null}
            </Box>

            <Popover
                open={Boolean(localeAnchor)}
                anchorEl={localeAnchor}
                onClose={handleCloseLocale}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{
                    paper: {
                        className: 'mt-2 w-72 rounded-2xl! p-4! shadow-lg!',
                    },
                }}
            >
                <Box className="flex flex-col gap-4">
                    <Box className="flex flex-col gap-2">
                        <Typography className="text-xs! font-bold! tracking-wider! text-neutral-600! uppercase!">
                            Languages
                        </Typography>
                        <Box className="flex flex-col gap-2">
                            {resume.locales.map((item) => {
                                const isActive =
                                    item.locale === resume.activeLocale;

                                return (
                                    <Box
                                        key={item.locale}
                                        className="flex items-center justify-between gap-2 rounded-xl px-2 py-2 hover:bg-neutral-100"
                                    >
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleSwitchLocaleClick(
                                                    item.locale,
                                                )
                                            }
                                            className="flex flex-1 cursor-pointer items-center gap-2 text-left text-sm font-medium text-neutral-800"
                                        >
                                            <Box className="flex w-4 justify-center text-[#0f766e]">
                                                {isActive ? (
                                                    <Check size={15} />
                                                ) : null}
                                            </Box>
                                            <span>{item.label}</span>
                                            {item.isMaster ? (
                                                <Chip
                                                    label="Master"
                                                    size="small"
                                                    className="h-5! text-[10px]!"
                                                />
                                            ) : null}
                                            {item.staleCount > 0 ? (
                                                <Chip
                                                    label={`${item.staleCount} stale`}
                                                    size="small"
                                                    color="warning"
                                                    className="h-5! text-[10px]!"
                                                />
                                            ) : null}
                                        </button>

                                        {!item.isMaster ? (
                                            <IconButton
                                                size="small"
                                                aria-label={`Remove ${item.label}`}
                                                onClick={() =>
                                                    handleRemoveLocaleClick(
                                                        item.locale,
                                                    )
                                                }
                                                className="p-2! text-neutral-400! hover:text-red-600!"
                                            >
                                                <Trash2 size={14} />
                                            </IconButton>
                                        ) : null}
                                    </Box>
                                );
                            })}
                        </Box>
                    </Box>

                    {staleTotal > 0 ? (
                        <Button
                            variant="contained"
                            fullWidth
                            disabled={syncing}
                            startIcon={<RefreshCw size={18} />}
                            onClick={handleSyncClick}
                            className="rounded-xl! bg-[#0f172a]! text-white!"
                        >
                            {syncing ? 'Updating…' : 'Update translations'}
                        </Button>
                    ) : null}

                    {addableLocales.length > 0 ? (
                        <Box className="flex flex-col gap-2 border-t border-neutral-100 pt-4">
                            <Typography className="text-xs! font-bold! tracking-wider! text-neutral-600! uppercase!">
                                Add language
                            </Typography>
                            <Box className="flex flex-wrap gap-2">
                                {addableLocales.map((item) => (
                                    <button
                                        key={item.locale}
                                        type="button"
                                        disabled={syncing}
                                        onClick={() =>
                                            handleAddLocaleClick(item.locale)
                                        }
                                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-800 transition-colors hover:border-neutral-400 hover:bg-neutral-50 disabled:opacity-50"
                                    >
                                        <Plus size={14} />
                                        <span>{item.label}</span>
                                    </button>
                                ))}
                            </Box>
                        </Box>
                    ) : null}
                </Box>
            </Popover>

            <Menu
                anchorEl={menuAnchor}
                open={Boolean(menuAnchor)}
                onClose={handleCloseMenu}
                slotProps={{
                    paper: {
                        className: 'mt-2 min-w-64 rounded-2xl!',
                    },
                }}
            >
                <MenuItem
                    onClick={handleToggleAutoSyncRow}
                    className="flex items-center justify-between gap-4!"
                >
                    <Typography className="text-[15px]! font-medium! text-neutral-900!">
                        Auto-sync translations
                    </Typography>
                    <Switch
                        size="small"
                        checked={resume.autoSyncTranslations}
                        onChange={handleToggleAutoSyncSwitch}
                    />
                </MenuItem>
                <Divider />
                <MenuItem
                    onClick={handleOpenDeleteDialog}
                    className="gap-2! text-red-600!"
                >
                    <Trash2 size={16} />
                    <span>Delete resume</span>
                </MenuItem>
                <MenuItem onClick={handleLogout} className="gap-2!">
                    <LogOut size={16} />
                    <span>Sign out</span>
                </MenuItem>
            </Menu>

            <Dialog
                open={deleteDialog.isOpen}
                onClose={handleCloseDeleteDialog}
                maxWidth="xs"
                fullWidth
            >
                <DialogHeader
                    title="Delete resume?"
                    disabled={deleting}
                    onClose={handleCloseDeleteDialog}
                />
                <DialogContent className="flex flex-col gap-4">
                    <Typography className="text-[15px]! text-neutral-600!">
                        This permanently removes “{resume.title}” and all of its
                        translations.
                    </Typography>
                    <Box className="mt-4 flex w-full gap-4">
                        <Button
                            fullWidth
                            variant="outlined"
                            disabled={deleting}
                            onClick={handleCloseDeleteDialog}
                            startIcon={<X size={18} />}
                        >
                            Cancel
                        </Button>
                        <Button
                            fullWidth
                            color="error"
                            variant="contained"
                            disabled={deleting}
                            onClick={handleDeleteResume}
                            startIcon={<Trash2 size={18} />}
                        >
                            Delete
                        </Button>
                    </Box>
                </DialogContent>
            </Dialog>
        </Box>
    );
};
