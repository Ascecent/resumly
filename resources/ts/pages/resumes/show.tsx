import { router } from '@inertiajs/react';
import { Box, Button, Card, CardContent, Typography } from '@mui/material';
import { Loader2, RefreshCw, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { route } from 'ziggy-js';
import { ScaledPreview } from '@/components/resume/scaled-preview';
import type { ResumeTemplateKeyValue } from '@/enums/resume-template-key';
import { useAddResumeLocale } from '@/hooks/use-add-resume-locale';
import { useAddResumeSection } from '@/hooks/use-add-resume-section';
import { useDeleteResumeSection } from '@/hooks/use-delete-resume-section';
import { useDownloadResumePdf } from '@/hooks/use-download-resume-pdf';
import { useRemoveResumeLocale } from '@/hooks/use-remove-resume-locale';
import { useReorderResumeSections } from '@/hooks/use-reorder-resume-sections';
import { useSaveResumeSection } from '@/hooks/use-save-resume-section';
import { useSyncResumeTranslations } from '@/hooks/use-sync-resume-translations';
import { useUpdateResume } from '@/hooks/use-update-resume';
import { useUploadResumePhoto } from '@/hooks/use-upload-resume-photo';
import { ToastManager } from '@/lib/toast';
import { CustomizePanel } from '@/pages/resumes/partials/customize-panel';
import { EditorTopBar } from '@/pages/resumes/partials/editor-top-bar';
import type { EditorMode } from '@/pages/resumes/partials/editor-top-bar';
import { EntryEditor } from '@/pages/resumes/partials/entry-editor';
import { PersonalDetailsCard } from '@/pages/resumes/partials/personal-details-card';
import { PersonalDetailsEditor } from '@/pages/resumes/partials/personal-details-editor';
import { SectionList } from '@/pages/resumes/partials/section-list';
import type {
    ResumeDocument,
    ResumeSection,
    SaveResult,
    SharedEntry,
    Theme,
    Wording,
} from '@/types/resume';

interface PageProps {
    resume: ResumeDocument;
}

type LeftView =
    | { kind: 'list' }
    | { kind: 'personal' }
    | { kind: 'entry'; sectionId: string; entryId: string };

type PendingSaveTarget =
    | { kind: 'identity'; resumeId: string }
    | { kind: 'section'; resumeId: string; sectionId: string };

interface PendingSave {
    timer: number;
    target: PendingSaveTarget;
    body: Record<string, unknown>;
    token: number;
}

interface TranslationActivity {
    label: string;
    detail: string;
}

const createBlankEntryPair = (): { entry: SharedEntry; wording: Wording } => {
    const id = crypto.randomUUID();

    return {
        entry: {
            id,
            position: 0,
            startDate: null,
            endDate: null,
            isCurrent: false,
            url: null,
            level: null,
            visible: true,
        },
        wording: {
            id,
            title: '',
            subtitle: '',
            organization: '',
            location: '',
            description: '',
        },
    };
};

export default function Page({ resume: initial }: PageProps) {
    const [resume, setResume] = useState(initial);
    const [mode, setMode] = useState<EditorMode>('content');
    const [leftView, setLeftView] = useState<LeftView>({ kind: 'list' });
    const [expandedId, setExpandedId] = useState<string | null>(
        initial.sections[0]?.id ?? null,
    );
    const [askSync, setAskSync] = useState(false);
    const [dismissedStale, setDismissedStale] = useState(0);
    const [savingCount, setSavingCount] = useState(0);
    const [translationActivity, setTranslationActivity] =
        useState<TranslationActivity | null>(null);

    const updateResumeMutation = useUpdateResume();
    const uploadPhotoMutation = useUploadResumePhoto();
    const addSectionMutation = useAddResumeSection();
    const saveSectionMutation = useSaveResumeSection();
    const deleteSectionMutation = useDeleteResumeSection();
    const reorderSectionsMutation = useReorderResumeSections();
    const addLocaleMutation = useAddResumeLocale();
    const removeLocaleMutation = useRemoveResumeLocale();
    const syncTranslationsMutation = useSyncResumeTranslations();
    const downloadPdfMutation = useDownloadResumePdf();

    const syncing = translationActivity !== null;

    const pendingRef = useRef<Map<string, PendingSave>>(new Map());
    const generationRef = useRef<Map<string, number>>(new Map());
    const inFlightRef = useRef<Map<string, Promise<void>>>(new Map());
    const resumeRef = useRef<ResumeDocument>(initial);

    const applyResume = (
        nextOrUpdater:
            | ResumeDocument
            | ((current: ResumeDocument) => ResumeDocument),
    ): ResumeDocument => {
        const next =
            typeof nextOrUpdater === 'function'
                ? nextOrUpdater(resumeRef.current)
                : nextOrUpdater;
        resumeRef.current = next;
        setResume(next);

        return next;
    };

    useEffect(() => {
        resumeRef.current = initial;
        setResume(initial);
    }, [initial]);

    useEffect(() => {
        const pending = pendingRef.current;

        return () => {
            pending.forEach((entry) => window.clearTimeout(entry.timer));
            pending.clear();
        };
    }, []);

    const staleTotal = resume.locales.reduce(
        (sum, locale) => sum + locale.staleCount,
        0,
    );
    const masterLabel =
        resume.locales.find((locale) => locale.isMaster)?.label ??
        resume.masterLocale;

    const executeSave = (
        key: string,
        target: PendingSaveTarget,
        body: Record<string, unknown>,
        token: number,
    ): Promise<void> => {
        const previous = inFlightRef.current.get(key) ?? Promise.resolve();

        const run = previous
            .catch(() => undefined)
            .then(async () => {
                if (generationRef.current.get(key) !== token) {
                    return;
                }

                setSavingCount((count) => count + 1);

                try {
                    const result: SaveResult =
                        target.kind === 'identity'
                            ? await updateResumeMutation.mutateAsync({
                                  resumeId: target.resumeId,
                                  body,
                              })
                            : await saveSectionMutation.mutateAsync({
                                  resumeId: target.resumeId,
                                  sectionId: target.sectionId,
                                  body,
                              });

                    if (generationRef.current.get(key) !== token) {
                        return;
                    }

                    applyResume((current) => {
                        if (target.kind === 'identity') {
                            return {
                                ...current,
                                locales: result.resume.locales,
                                headerSync: result.resume.headerSync,
                            };
                        }

                        const savedSection = result.resume.sections.find(
                            (item) => item.id === target.sectionId,
                        );

                        if (!savedSection) {
                            return {
                                ...current,
                                locales: result.resume.locales,
                            };
                        }

                        return {
                            ...current,
                            locales: result.resume.locales,
                            sections: current.sections.map((item) =>
                                item.id === target.sectionId
                                    ? {
                                          ...item,
                                          translation: {
                                              ...item.translation,
                                              sync: savedSection.translation
                                                  .sync,
                                          },
                                      }
                                    : item,
                            ),
                        };
                    });

                    const nextStale = result.resume.locales.reduce(
                        (sum, locale) => sum + locale.staleCount,
                        0,
                    );

                    if (result.promptSync && nextStale !== dismissedStale) {
                        setAskSync(true);
                    }
                } catch {
                    ToastManager.error('Could not save your changes.');
                } finally {
                    setSavingCount((count) => Math.max(0, count - 1));
                }
            })
            .finally(() => {
                if (inFlightRef.current.get(key) === run) {
                    inFlightRef.current.delete(key);
                }
            });

        inFlightRef.current.set(key, run);

        return run;
    };

    const scheduleSave = (
        key: string,
        target: PendingSaveTarget,
        body: Record<string, unknown>,
    ) => {
        const token = (generationRef.current.get(key) ?? 0) + 1;
        generationRef.current.set(key, token);

        const existing = pendingRef.current.get(key);

        if (existing) {
            window.clearTimeout(existing.timer);
        }

        const timer = window.setTimeout(() => {
            pendingRef.current.delete(key);
            void executeSave(key, target, body, token);
        }, 550);

        pendingRef.current.set(key, { timer, target, body, token });
    };

    const flushPendingSaves = async (): Promise<void> => {
        const entries = Array.from(pendingRef.current.entries());
        pendingRef.current.clear();

        for (const [key, item] of entries) {
            window.clearTimeout(item.timer);
            void executeSave(key, item.target, item.body, item.token);
        }

        const active = Array.from(inFlightRef.current.values());

        if (active.length > 0) {
            await Promise.allSettled(active);
        }
    };

    const saveIdentity = (
        patchOrUpdater:
            | Partial<ResumeDocument>
            | ((current: ResumeDocument) => Partial<ResumeDocument>),
    ) => {
        const next = applyResume((current) => {
            const patch =
                typeof patchOrUpdater === 'function'
                    ? patchOrUpdater(current)
                    : patchOrUpdater;

            return { ...current, ...patch };
        });

        scheduleSave(
            `resume:${next.id}`,
            { kind: 'identity', resumeId: next.id },
            {
                locale: next.activeLocale,
                title: next.title,
                fullName: next.fullName,
                headline: next.headline,
                personalDetails: next.personalDetails,
                autoSyncTranslations: next.autoSyncTranslations,
                templateKey: next.templateKey,
                theme: next.theme,
            },
        );
    };

    const saveSection = (section: ResumeSection) => {
        const next = applyResume((current) => ({
            ...current,
            sections: current.sections.map((item) =>
                item.id === section.id ? section : item,
            ),
        }));

        scheduleSave(
            `section:${section.id}`,
            { kind: 'section', resumeId: next.id, sectionId: section.id },
            {
                locale: next.activeLocale,
                visible: section.visible,
                style: section.style,
                entries: section.entries,
                heading: section.translation.heading,
                body: section.translation.body,
                translationEntries: section.translation.entries,
            },
        );
    };

    const handleSelectMode = (nextMode: EditorMode) => {
        void flushPendingSaves();
        setMode(nextMode);
        setLeftView({ kind: 'list' });
    };

    const handleChangeTitle = (title: string) => {
        saveIdentity({ title });
    };

    const handleToggleAutoSync = (autoSyncTranslations: boolean) => {
        saveIdentity({ autoSyncTranslations });
    };

    const handleUploadPhoto = (file: File) => {
        const current = resumeRef.current;
        const data = new FormData();
        data.append('photo', file);
        data.append('locale', current.activeLocale);

        void uploadPhotoMutation
            .mutateAsync({ resumeId: current.id, data })
            .then((result) => {
                applyResume((latest) => ({
                    ...latest,
                    photoUrl: result.resume.photoUrl,
                }));
                ToastManager.success('Photo updated');
            });
    };

    const handleAddSection = (type: string) => {
        void flushPendingSaves().then(() => {
            const current = resumeRef.current;

            return addSectionMutation
                .mutateAsync({
                    resumeId: current.id,
                    body: { type, locale: current.activeLocale },
                })
                .then((result) => {
                    const newest = result.resume.sections.at(-1);

                    applyResume((latest) => {
                        const existingIds = new Set(
                            latest.sections.map((item) => item.id),
                        );
                        const added = result.resume.sections.filter(
                            (item) => !existingIds.has(item.id),
                        );

                        return {
                            ...latest,
                            locales: result.resume.locales,
                            sections: [...latest.sections, ...added],
                        };
                    });

                    if (newest) {
                        setExpandedId(newest.id);
                    }
                });
        });
    };

    const handleAddEntry = (section: ResumeSection) => {
        const { entry, wording } = createBlankEntryPair();
        const updated: ResumeSection = {
            ...section,
            entries: [...section.entries, entry],
            translation: {
                ...section.translation,
                entries: [...section.translation.entries, wording],
            },
        };
        saveSection(updated);
        setExpandedId(section.id);
        setLeftView({
            kind: 'entry',
            sectionId: section.id,
            entryId: entry.id,
        });
    };

    const handleDeleteSection = (sectionId: string) => {
        void flushPendingSaves().then(() => {
            const current = resumeRef.current;

            return deleteSectionMutation
                .mutateAsync({
                    resumeId: current.id,
                    sectionId,
                    locale: current.activeLocale,
                })
                .then((result) => {
                    applyResume((latest) => ({
                        ...latest,
                        locales: result.resume.locales,
                        sections: latest.sections.filter(
                            (item) => item.id !== sectionId,
                        ),
                    }));

                    if (expandedId === sectionId) {
                        setExpandedId(null);
                    }
                });
        });
    };

    const handleReorderSections = (ids: string[]) => {
        const next = applyResume((current) => {
            const reordered = ids
                .map((id, position) => {
                    const found = current.sections.find(
                        (item) => item.id === id,
                    );

                    return found ? { ...found, position } : null;
                })
                .filter((item): item is ResumeSection => item !== null);

            return { ...current, sections: reordered };
        });

        void reorderSectionsMutation
            .mutateAsync({
                resumeId: next.id,
                body: { ids, locale: next.activeLocale },
            })
            .then((result) => {
                applyResume((latest) => ({
                    ...latest,
                    locales: result.resume.locales,
                }));
            });
    };

    const handleSwitchLocale = (locale: string) => {
        void flushPendingSaves().then(() => {
            setLeftView({ kind: 'list' });
            router.get(
                route('resumes.show', { resume: resume.id }),
                { locale },
                { preserveScroll: true },
            );
        });
    };

    const handleAddLocale = (locale: string) => {
        const label =
            resume.availableLocales.find((item) => item.locale === locale)
                ?.label ?? locale;

        setTranslationActivity({
            label: `Translating to ${label}…`,
            detail: 'Please wait while your resume content is being translated.',
        });

        void flushPendingSaves()
            .then(() =>
                addLocaleMutation.mutateAsync({
                    resumeId: resume.id,
                    body: { locale },
                }),
            )
            .then((result) => {
                applyResume(result.resume);
                ToastManager.success(`${label} added`);
                router.get(
                    route('resumes.show', { resume: resume.id }),
                    { locale },
                    {
                        preserveScroll: true,
                        onFinish: () => {
                            setTranslationActivity(null);
                        },
                    },
                );
            })
            .catch(() => {
                setTranslationActivity(null);
            });
    };

    const handleRemoveLocale = (locale: string) => {
        const label =
            resume.locales.find((item) => item.locale === locale)?.label ??
            locale;

        setTranslationActivity({
            label: `Removing ${label}…`,
            detail: 'Please wait while this language is removed.',
        });

        void flushPendingSaves()
            .then(() =>
                removeLocaleMutation.mutateAsync({
                    resumeId: resume.id,
                    locale,
                }),
            )
            .then((result) => {
                applyResume(result.resume);
                ToastManager.success(`${label} removed`);

                if (resume.activeLocale === locale) {
                    router.get(
                        route('resumes.show', { resume: resume.id }),
                        { locale: result.resume.masterLocale },
                        {
                            onFinish: () => {
                                setTranslationActivity(null);
                            },
                        },
                    );

                    return;
                }

                setTranslationActivity(null);
            })
            .catch(() => {
                setTranslationActivity(null);
            });
    };

    const handleSyncTranslations = () => {
        setTranslationActivity({
            label: 'Updating translations…',
            detail: 'Please wait while your other languages are updated.',
        });

        void flushPendingSaves()
            .then(() =>
                syncTranslationsMutation.mutateAsync({
                    resumeId: resume.id,
                    body: { activeLocale: resume.activeLocale },
                }),
            )
            .then((result) => {
                applyResume(result.resume);
                setAskSync(false);
                ToastManager.success('Translations updated');
            })
            .finally(() => {
                setTranslationActivity(null);
            });
    };

    const handleDismissAskSync = () => {
        setAskSync(false);
        setDismissedStale(staleTotal);
    };

    const handleUseFieldTranslation = (
        sectionId: string | null,
        field: string,
    ) => {
        setTranslationActivity({
            label: 'Restoring translation…',
            detail: 'Please wait while the translated wording is restored.',
        });

        void flushPendingSaves()
            .then(() =>
                syncTranslationsMutation.mutateAsync({
                    resumeId: resume.id,
                    body: {
                        sectionId,
                        field,
                        force: true,
                        activeLocale: resume.activeLocale,
                    },
                }),
            )
            .then((result) => {
                applyResume(result.resume);
                ToastManager.success('Translation restored');
            })
            .finally(() => {
                setTranslationActivity(null);
            });
    };

    const handleUseHeaderTranslation = (field: string) => {
        handleUseFieldTranslation(null, field);
    };

    const handleOpenPersonalEditor = () => {
        setLeftView({ kind: 'personal' });
    };

    const handleToggleSectionExpand = (id: string) => {
        setExpandedId((current) => (current === id ? null : id));
    };

    const handleEditEntry = (sectionId: string, entryId: string) => {
        setExpandedId(sectionId);
        setLeftView({ kind: 'entry', sectionId, entryId });
    };

    const handleDoneEditing = () => {
        void flushPendingSaves();
        setLeftView({ kind: 'list' });
    };

    const handleSelectTemplate = (
        templateKey: ResumeTemplateKeyValue,
        theme: Theme,
    ) => {
        saveIdentity({ templateKey, theme });
    };

    const handleChangeTheme = (patch: Partial<Theme>) => {
        saveIdentity((current) => ({
            theme: { ...current.theme, ...patch },
        }));
    };

    const handleDownload = () => {
        if (downloadPdfMutation.isPending) {
            return;
        }

        void flushPendingSaves()
            .then(() =>
                downloadPdfMutation.mutateAsync({
                    resumeId: resume.id,
                    locale: resume.activeLocale,
                }),
            )
            .then(({ blob, filename }) => {
                const fallbackSlug =
                    resume.title
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, '-')
                        .replace(/(^-|-$)/g, '') || 'resume';
                const resolvedName =
                    filename ?? `${fallbackSlug}-${resume.activeLocale}.pdf`;

                const blobUrl = URL.createObjectURL(
                    new Blob([blob], { type: 'application/pdf' }),
                );
                const link = document.createElement('a');
                link.href = blobUrl;
                link.download = resolvedName;
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
            })
            .catch(() => {
                ToastManager.error('Could not generate the PDF right now.');
            });
    };

    const editingSection =
        leftView.kind === 'entry'
            ? resume.sections.find((item) => item.id === leftView.sectionId)
            : undefined;

    return (
        <Box className="min-h-screen bg-[#f2f5f7]">
            <EditorTopBar
                resume={resume}
                mode={mode}
                saving={savingCount > 0}
                downloading={downloadPdfMutation.isPending}
                translationStatus={translationActivity?.label ?? null}
                onSelectMode={handleSelectMode}
                onChangeTitle={handleChangeTitle}
                onToggleAutoSync={handleToggleAutoSync}
                onSwitchLocale={handleSwitchLocale}
                onAddLocale={handleAddLocale}
                onRemoveLocale={handleRemoveLocale}
                onSyncTranslations={handleSyncTranslations}
                onDownload={handleDownload}
            />

            <Box className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 px-6 py-6 lg:grid-cols-[500px_1fr] xl:grid-cols-[540px_1fr]">
                <Box className="flex min-w-0 flex-col gap-4">
                    {translationActivity ? (
                        <Card
                            role="status"
                            aria-live="polite"
                            className="rounded-2xl! border! border-teal-200! bg-[#f0fdfa]! shadow-none!"
                        >
                            <CardContent className="flex items-center gap-4 p-4!">
                                <Loader2
                                    size={20}
                                    className="shrink-0 animate-spin text-[#0f766e]"
                                />
                                <Box className="flex flex-col">
                                    <Typography className="text-[15px]! font-bold! text-[#134e4a]!">
                                        {translationActivity.label}
                                    </Typography>
                                    <Typography className="text-sm! text-[#115e59]/85!">
                                        {translationActivity.detail}
                                    </Typography>
                                </Box>
                            </CardContent>
                        </Card>
                    ) : null}

                    {askSync ? (
                        <Card className="rounded-2xl! border! border-amber-200! bg-amber-50/90! shadow-none!">
                            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4!">
                                <Typography className="text-[15px]! font-semibold! text-amber-950!">
                                    Update other languages from these{' '}
                                    {masterLabel} changes?
                                </Typography>
                                <Box className="flex items-center gap-2">
                                    <Button
                                        size="small"
                                        variant="contained"
                                        disabled={syncing}
                                        startIcon={
                                            syncing ? (
                                                <Loader2
                                                    size={16}
                                                    className="animate-spin"
                                                />
                                            ) : (
                                                <RefreshCw size={16} />
                                            )
                                        }
                                        onClick={handleSyncTranslations}
                                        className="rounded-xl! bg-[#0f172a]! text-white!"
                                    >
                                        {syncing ? 'Updating…' : 'Update'}
                                    </Button>
                                    <Button
                                        size="small"
                                        variant="text"
                                        startIcon={<X size={16} />}
                                        onClick={handleDismissAskSync}
                                        className="text-amber-900!"
                                    >
                                        Not now
                                    </Button>
                                </Box>
                            </CardContent>
                        </Card>
                    ) : null}

                    {mode === 'customize' ? (
                        <CustomizePanel
                            resume={resume}
                            onSelectTemplate={handleSelectTemplate}
                            onChangeTheme={handleChangeTheme}
                        />
                    ) : null}

                    {mode === 'content' && leftView.kind === 'personal' ? (
                        <PersonalDetailsEditor
                            resume={resume}
                            onChange={saveIdentity}
                            onUploadPhoto={handleUploadPhoto}
                            onUseTranslation={handleUseHeaderTranslation}
                            onDone={handleDoneEditing}
                        />
                    ) : null}

                    {mode === 'content' &&
                    leftView.kind === 'entry' &&
                    editingSection ? (
                        <EntryEditor
                            resume={resume}
                            section={editingSection}
                            entryId={leftView.entryId}
                            onSaveSection={saveSection}
                            onUseTranslation={handleUseFieldTranslation}
                            onDone={handleDoneEditing}
                        />
                    ) : null}

                    {mode === 'content' && leftView.kind === 'list' ? (
                        <Box className="flex flex-col gap-4">
                            <PersonalDetailsCard
                                resume={resume}
                                onEdit={handleOpenPersonalEditor}
                                onUploadPhoto={handleUploadPhoto}
                            />
                            <SectionList
                                resume={resume}
                                expandedId={expandedId}
                                onToggleExpand={handleToggleSectionExpand}
                                onEditEntry={handleEditEntry}
                                onAddEntry={handleAddEntry}
                                onAddSection={handleAddSection}
                                onSaveSection={saveSection}
                                onDeleteSection={handleDeleteSection}
                                onReorderSections={handleReorderSections}
                                onUseTranslation={handleUseFieldTranslation}
                            />
                        </Box>
                    ) : null}
                </Box>

                <Box className="min-w-0 lg:sticky lg:top-6 lg:self-start">
                    <ScaledPreview resume={resume} />
                </Box>
            </Box>
        </Box>
    );
}
