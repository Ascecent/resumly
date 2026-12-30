import { Alert, Box, Card, CardContent, Typography } from '@mui/material';
import { useState } from 'react';
import { ResumeTemplateKey } from '@/enums/resume-template-key';
import type { ResumeTemplateKeyValue } from '@/enums/resume-template-key';
import { SteppedSliderRow } from '@/pages/resumes/partials/stepped-slider-row';
import type {
    EntryHeaderOrder,
    EntryLayout,
    ResumeDocument,
    Theme,
} from '@/types/resume';
import {
    RESUME_FONT_GROUPS,
    resolveResumeFontFamily,
} from '@/utils/resume-fonts';
import type { ResumeFontOption } from '@/utils/resume-fonts';

interface CustomizePanelProps {
    resume: ResumeDocument;
    onSelectTemplate: (
        templateKey: ResumeTemplateKeyValue,
        theme: Theme,
    ) => void;
    onChangeTheme: (patch: Partial<Theme>) => void;
}

const ACCENT_SWATCHES = [
    '#0f172a',
    '#0f766e',
    '#0369a1',
    '#1d4ed8',
    '#b45309',
    '#334155',
    '#991b1b',
];

const NAV_ITEMS = [
    { id: 'customize-templates', label: 'Templates' },
    { id: 'customize-entry-layout', label: 'Entry Layout' },
    { id: 'customize-font-size', label: 'Font Size' },
    { id: 'customize-spacing', label: 'Spacing' },
    { id: 'customize-font', label: 'Font' },
    { id: 'customize-colors', label: 'Colors' },
    { id: 'customize-document', label: 'Document' },
];

const ENTRY_LAYOUT_OPTIONS: Array<{ value: EntryLayout; label: string }> = [
    { value: 'left-column', label: 'Left column' },
    { value: 'right-aligned', label: 'Right aligned' },
    { value: 'two-row', label: 'Classic (2 rows)' },
    { value: 'stacked', label: 'Stacked' },
];

const HEADER_ORDER_OPTIONS: Array<{
    value: EntryHeaderOrder;
    label: string;
}> = [
    { value: 'title-first', label: 'Title first' },
    { value: 'org-first', label: 'Organization first' },
];

const DATE_FORMAT_OPTIONS = [
    { value: 'MM/YYYY', label: '01/2026' },
    { value: 'MMM YYYY', label: 'Jan 2026' },
    { value: 'YYYY', label: '2026' },
];

export const CustomizePanel = ({
    resume,
    onSelectTemplate,
    onChangeTheme,
}: CustomizePanelProps) => {
    const [activeAnchor, setActiveAnchor] = useState(NAV_ITEMS[0].id);
    const theme = resume.theme;

    const baseFontSize = theme.baseFontSize ?? 10;
    const nameFontOffset = theme.nameFontOffset ?? 8;
    const headlineFontOffset = theme.headlineFontOffset ?? 3.5;
    const headingFontOffset = theme.headingFontOffset ?? 1.5;
    const lineHeight = theme.lineHeight ?? 1.35;
    const entryGap = theme.entryGap ?? 12;
    const marginX = theme.marginX ?? 12;
    const marginY = theme.marginY ?? 12;
    const entryLayout: EntryLayout = theme.entryLayout ?? 'left-column';
    const entryHeaderOrder: EntryHeaderOrder =
        theme.entryHeaderOrder ?? 'title-first';

    const sidebarTemplate = resume.templates.find(
        (item) => item.key === ResumeTemplateKey.SIDEBAR,
    );

    const handleJump = (id: string) => {
        setActiveAnchor(id);
        document.getElementById(id)?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
        });
    };

    const handleBaseFontSizeChange = (value: number) => {
        onChangeTheme({ baseFontSize: value });
    };

    const handleNameFontOffsetChange = (value: number) => {
        onChangeTheme({ nameFontOffset: value });
    };

    const handleHeadlineFontOffsetChange = (value: number) => {
        onChangeTheme({ headlineFontOffset: value });
    };

    const handleHeadingFontOffsetChange = (value: number) => {
        onChangeTheme({ headingFontOffset: value });
    };

    const handleLineHeightChange = (value: number) => {
        onChangeTheme({ lineHeight: value });
    };

    const handleEntryGapChange = (value: number) => {
        onChangeTheme({ entryGap: value });
    };

    const handleMarginXChange = (value: number) => {
        onChangeTheme({ marginX: value });
    };

    const handleMarginYChange = (value: number) => {
        onChangeTheme({ marginY: value });
    };

    const handleCustomAccentChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        onChangeTheme({ accent: event.target.value });
    };

    const handleSelectFont = (option: ResumeFontOption) => {
        onChangeTheme({
            font: option.family,
            serif: option.category === 'serif',
        });
    };

    const handleSelectA4 = () => {
        onChangeTheme({ pageSize: 'a4' });
    };

    const handleSelectLetter = () => {
        onChangeTheme({ pageSize: 'letter' });
    };

    const pillClass = (active: boolean) =>
        active
            ? 'flex-1 cursor-pointer rounded-xl bg-[#0f172a] px-4 py-2 text-sm font-semibold text-white transition-colors'
            : 'flex-1 cursor-pointer rounded-xl bg-[#f1f5f9] px-4 py-2 text-sm font-medium text-neutral-800 transition-colors hover:bg-[#e2e8f0]';

    return (
        <Box className="flex items-start gap-6">
            <Box
                component="nav"
                className="sticky top-6 hidden w-28 shrink-0 flex-col gap-2 sm:flex"
            >
                {NAV_ITEMS.map((item) => {
                    const active = activeAnchor === item.id;

                    return (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => handleJump(item.id)}
                            className={
                                active
                                    ? 'cursor-pointer border-l-2 border-[#0f766e] py-2 pl-4 text-left text-sm font-bold text-[#0f766e]'
                                    : 'cursor-pointer border-l-2 border-transparent py-2 pl-4 text-left text-sm font-medium text-neutral-600 hover:text-neutral-950'
                            }
                        >
                            {item.label}
                        </button>
                    );
                })}
            </Box>

            <Box className="flex min-w-0 flex-1 flex-col gap-4">
                <Card
                    id="customize-templates"
                    className="rounded-2xl! bg-white! shadow-xs! ring-1 ring-black/6"
                >
                    <CardContent className="flex flex-col gap-4 p-6!">
                        <Typography
                            variant="h6"
                            className="text-xl! font-extrabold! tracking-tight! text-neutral-950!"
                        >
                            Templates
                        </Typography>

                        <Box className="grid grid-cols-2 gap-4">
                            {resume.templates.map((template) => {
                                const selected =
                                    resume.templateKey === template.key;

                                return (
                                    <button
                                        key={template.key}
                                        type="button"
                                        onClick={() =>
                                            onSelectTemplate(
                                                template.key,
                                                template.theme,
                                            )
                                        }
                                        className={
                                            selected
                                                ? 'flex cursor-pointer flex-col gap-2 rounded-xl border-2 border-[#0f766e] bg-[#f0fdfa] p-4 text-left transition-all'
                                                : 'flex cursor-pointer flex-col gap-2 rounded-xl border border-neutral-200 bg-white p-4 text-left transition-all hover:border-neutral-400'
                                        }
                                    >
                                        <Box className="flex h-16 w-full flex-col gap-2 rounded-lg bg-[#f1f5f9] p-2">
                                            <Box
                                                className="h-2 w-1/2 rounded-full"
                                                style={{
                                                    backgroundColor:
                                                        template.theme.accent,
                                                }}
                                            />
                                            {template.key ===
                                            ResumeTemplateKey.SIDEBAR ? (
                                                <Box className="grid flex-1 grid-cols-[1fr_2fr] gap-2">
                                                    <Box className="rounded-xs bg-neutral-300/80" />
                                                    <Box className="rounded-xs bg-neutral-200" />
                                                </Box>
                                            ) : (
                                                <Box className="flex flex-1 flex-col gap-1">
                                                    <Box className="h-1.5 w-full rounded-full bg-neutral-300" />
                                                    <Box className="h-1.5 w-4/5 rounded-full bg-neutral-200" />
                                                    <Box className="h-1.5 w-3/5 rounded-full bg-neutral-200" />
                                                </Box>
                                            )}
                                        </Box>
                                        <Typography className="text-sm! font-bold! text-neutral-950!">
                                            {template.label}
                                        </Typography>
                                    </button>
                                );
                            })}
                        </Box>

                        {resume.templateKey === ResumeTemplateKey.SIDEBAR &&
                        sidebarTemplate?.note ? (
                            <Alert
                                severity="info"
                                className="rounded-xl! text-xs!"
                            >
                                {sidebarTemplate.note}
                            </Alert>
                        ) : null}
                    </CardContent>
                </Card>

                <Card
                    id="customize-entry-layout"
                    className="rounded-2xl! bg-white! shadow-xs! ring-1 ring-black/6"
                >
                    <CardContent className="flex flex-col gap-4 p-6!">
                        <Box className="flex flex-col gap-1">
                            <Typography
                                variant="h6"
                                className="text-xl! font-extrabold! tracking-tight! text-neutral-950!"
                            >
                                Entry Layout
                            </Typography>
                            <Typography className="text-xs! text-neutral-500!">
                                Default arrangement for Experience, Education,
                                and other dated sections. You can override this
                                per section.
                            </Typography>
                        </Box>

                        <Box className="grid grid-cols-2 gap-4">
                            {ENTRY_LAYOUT_OPTIONS.map((option) => {
                                const selected = entryLayout === option.value;

                                return (
                                    <button
                                        key={option.value}
                                        type="button"
                                        onClick={() =>
                                            onChangeTheme({
                                                entryLayout: option.value,
                                            })
                                        }
                                        className={
                                            selected
                                                ? 'flex cursor-pointer flex-col gap-2 rounded-xl border-2 border-[#0f766e] bg-[#f0fdfa] p-4 text-left transition-all'
                                                : 'flex cursor-pointer flex-col gap-2 rounded-xl border border-neutral-200 bg-white p-4 text-left transition-all hover:border-neutral-400'
                                        }
                                    >
                                        <Box className="flex h-12 w-full flex-col justify-center gap-1 rounded-lg bg-[#f1f5f9] p-2">
                                            {option.value === 'left-column' ? (
                                                <Box className="grid grid-cols-[28%_1fr] gap-2">
                                                    <Box className="flex flex-col gap-1">
                                                        <Box className="h-1.5 w-full rounded-full bg-neutral-400" />
                                                        <Box className="h-1 w-3/4 rounded-full bg-neutral-300" />
                                                    </Box>
                                                    <Box className="flex flex-col gap-1">
                                                        <Box className="h-1.5 w-4/5 rounded-full bg-neutral-700" />
                                                        <Box className="h-1 w-full rounded-full bg-neutral-300" />
                                                        <Box className="h-1 w-2/3 rounded-full bg-neutral-300" />
                                                    </Box>
                                                </Box>
                                            ) : null}

                                            {option.value ===
                                            'right-aligned' ? (
                                                <Box className="flex flex-col gap-1">
                                                    <Box className="flex items-start justify-between gap-2">
                                                        <Box className="h-1.5 w-1/2 rounded-full bg-neutral-700" />
                                                        <Box className="flex w-1/3 flex-col items-end gap-1">
                                                            <Box className="h-1.5 w-full rounded-full bg-neutral-400" />
                                                            <Box className="h-1 w-3/4 rounded-full bg-neutral-300" />
                                                        </Box>
                                                    </Box>
                                                    <Box className="h-1 w-4/5 rounded-full bg-neutral-300" />
                                                </Box>
                                            ) : null}

                                            {option.value === 'two-row' ? (
                                                <Box className="flex flex-col gap-1">
                                                    <Box className="flex items-center justify-between gap-2">
                                                        <Box className="h-1.5 w-1/2 rounded-full bg-neutral-700" />
                                                        <Box className="h-1.5 w-1/4 rounded-full bg-neutral-400" />
                                                    </Box>
                                                    <Box className="flex items-center justify-between gap-2">
                                                        <Box className="h-1 w-2/5 rounded-full bg-neutral-500" />
                                                        <Box className="h-1 w-1/5 rounded-full bg-neutral-300" />
                                                    </Box>
                                                    <Box className="h-1 w-4/5 rounded-full bg-neutral-300" />
                                                </Box>
                                            ) : null}

                                            {option.value === 'stacked' ? (
                                                <Box className="flex flex-col gap-1">
                                                    <Box className="h-1.5 w-3/5 rounded-full bg-neutral-700" />
                                                    <Box className="h-1 w-1/2 rounded-full bg-neutral-400" />
                                                    <Box className="h-1 w-4/5 rounded-full bg-neutral-300" />
                                                </Box>
                                            ) : null}
                                        </Box>
                                        <Typography className="text-sm! font-bold! text-neutral-950!">
                                            {option.label}
                                        </Typography>
                                    </button>
                                );
                            })}
                        </Box>

                        <Box className="flex flex-col gap-2">
                            <Typography className="text-sm! font-semibold! text-neutral-800!">
                                Header Order
                            </Typography>
                            <Box className="flex gap-2">
                                {HEADER_ORDER_OPTIONS.map((option) => (
                                    <button
                                        key={option.value}
                                        type="button"
                                        onClick={() =>
                                            onChangeTheme({
                                                entryHeaderOrder: option.value,
                                            })
                                        }
                                        className={pillClass(
                                            entryHeaderOrder === option.value,
                                        )}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </Box>
                        </Box>
                    </CardContent>
                </Card>

                <Card
                    id="customize-font-size"
                    className="rounded-2xl! bg-white! shadow-xs! ring-1 ring-black/6"
                >
                    <CardContent className="flex flex-col gap-4 p-6!">
                        <Typography
                            variant="h6"
                            className="text-xl! font-extrabold! tracking-tight! text-neutral-950!"
                        >
                            Font Size
                        </Typography>

                        <SteppedSliderRow
                            label="Base Font Size"
                            value={baseFontSize}
                            display={`${baseFontSize}pt`}
                            min={8}
                            max={12}
                            step={0.5}
                            onChange={handleBaseFontSizeChange}
                        />
                        <SteppedSliderRow
                            label="Full Name"
                            value={nameFontOffset}
                            display={`+${nameFontOffset}pt`}
                            min={4}
                            max={14}
                            step={1}
                            onChange={handleNameFontOffsetChange}
                        />
                        <SteppedSliderRow
                            label="Professional Title"
                            value={headlineFontOffset}
                            display={`+${headlineFontOffset}pt`}
                            min={0}
                            max={6}
                            step={0.5}
                            onChange={handleHeadlineFontOffsetChange}
                        />
                        <SteppedSliderRow
                            label="Section Headings"
                            value={headingFontOffset}
                            display={`+${headingFontOffset}pt`}
                            min={0}
                            max={5}
                            step={0.5}
                            onChange={handleHeadingFontOffsetChange}
                        />
                    </CardContent>
                </Card>

                <Card
                    id="customize-spacing"
                    className="rounded-2xl! bg-white! shadow-xs! ring-1 ring-black/6"
                >
                    <CardContent className="flex flex-col gap-4 p-6!">
                        <Typography
                            variant="h6"
                            className="text-xl! font-extrabold! tracking-tight! text-neutral-950!"
                        >
                            Spacing
                        </Typography>

                        <SteppedSliderRow
                            label="Line Height"
                            value={lineHeight}
                            display={lineHeight.toFixed(2)}
                            min={1.1}
                            max={1.7}
                            step={0.1}
                            onChange={handleLineHeightChange}
                        />
                        <SteppedSliderRow
                            label="Space Between Entries"
                            value={entryGap}
                            display={`${entryGap}px`}
                            min={6}
                            max={24}
                            step={2}
                            onChange={handleEntryGapChange}
                        />
                        <SteppedSliderRow
                            label="Left & Right Margin"
                            value={marginX}
                            display={`${marginX}mm`}
                            min={8}
                            max={24}
                            step={2}
                            onChange={handleMarginXChange}
                        />
                        <SteppedSliderRow
                            label="Top & Bottom Margin"
                            value={marginY}
                            display={`${marginY}mm`}
                            min={8}
                            max={24}
                            step={2}
                            onChange={handleMarginYChange}
                        />
                    </CardContent>
                </Card>

                <Card
                    id="customize-font"
                    className="rounded-2xl! bg-white! shadow-xs! ring-1 ring-black/6"
                >
                    <CardContent className="flex flex-col gap-4 p-6!">
                        <Typography
                            variant="h6"
                            className="text-xl! font-extrabold! tracking-tight! text-neutral-950!"
                        >
                            Font
                        </Typography>
                        <Box className="flex flex-col gap-4">
                            {RESUME_FONT_GROUPS.map((group) => (
                                <Box
                                    key={group.category}
                                    className="flex flex-col gap-2"
                                >
                                    <Typography className="text-xs! font-bold! tracking-wider! text-neutral-500! uppercase!">
                                        {group.label}
                                    </Typography>
                                    <Box className="grid grid-cols-2 gap-2">
                                        {group.fonts.map((option) => {
                                            const selected =
                                                theme.font === option.family;

                                            return (
                                                <button
                                                    key={option.family}
                                                    type="button"
                                                    onClick={() =>
                                                        handleSelectFont(option)
                                                    }
                                                    style={{
                                                        fontFamily:
                                                            resolveResumeFontFamily(
                                                                option.family,
                                                                option.category ===
                                                                    'serif',
                                                            ),
                                                    }}
                                                    className={
                                                        selected
                                                            ? 'cursor-pointer rounded-xl border-2 border-[#0f766e] bg-[#f0fdfa] px-4 py-2 text-left text-[15px] font-semibold text-[#0f172a] transition-all'
                                                            : 'cursor-pointer rounded-xl border border-neutral-200 bg-white px-4 py-2 text-left text-[15px] font-medium text-neutral-800 transition-all hover:border-neutral-400 hover:bg-neutral-50'
                                                    }
                                                >
                                                    {option.family}
                                                </button>
                                            );
                                        })}
                                    </Box>
                                </Box>
                            ))}
                        </Box>
                    </CardContent>
                </Card>

                <Card
                    id="customize-colors"
                    className="rounded-2xl! bg-white! shadow-xs! ring-1 ring-black/6"
                >
                    <CardContent className="flex flex-col gap-4 p-6!">
                        <Typography
                            variant="h6"
                            className="text-xl! font-extrabold! tracking-tight! text-neutral-950!"
                        >
                            Colors
                        </Typography>
                        <Box className="flex flex-wrap items-center gap-4">
                            {ACCENT_SWATCHES.map((swatch) => {
                                const selected =
                                    theme.accent.toLowerCase() ===
                                    swatch.toLowerCase();

                                return (
                                    <button
                                        key={swatch}
                                        type="button"
                                        aria-label={`Accent ${swatch}`}
                                        onClick={() =>
                                            onChangeTheme({ accent: swatch })
                                        }
                                        className={
                                            selected
                                                ? 'h-8 w-8 cursor-pointer rounded-full ring-2 ring-neutral-900 ring-offset-2'
                                                : 'h-8 w-8 cursor-pointer rounded-full ring-1 ring-black/10 transition-transform hover:scale-110'
                                        }
                                        style={{ backgroundColor: swatch }}
                                    />
                                );
                            })}
                            <input
                                type="color"
                                aria-label="Custom accent color"
                                value={theme.accent}
                                onChange={handleCustomAccentChange}
                                className="h-8 w-10 cursor-pointer rounded-lg border border-neutral-200 bg-white p-0.5"
                            />
                        </Box>
                    </CardContent>
                </Card>

                <Card
                    id="customize-document"
                    className="rounded-2xl! bg-white! shadow-xs! ring-1 ring-black/6"
                >
                    <CardContent className="flex flex-col gap-4 p-6!">
                        <Typography
                            variant="h6"
                            className="text-xl! font-extrabold! tracking-tight! text-neutral-950!"
                        >
                            Document
                        </Typography>

                        <Box className="flex flex-col gap-2">
                            <Typography className="text-sm! font-semibold! text-neutral-800!">
                                Page Size
                            </Typography>
                            <Box className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={handleSelectA4}
                                    className={pillClass(
                                        theme.pageSize === 'a4',
                                    )}
                                >
                                    A4
                                </button>
                                <button
                                    type="button"
                                    onClick={handleSelectLetter}
                                    className={pillClass(
                                        theme.pageSize === 'letter',
                                    )}
                                >
                                    US Letter
                                </button>
                            </Box>
                        </Box>

                        <Box className="flex flex-col gap-2">
                            <Typography className="text-sm! font-semibold! text-neutral-800!">
                                Date Format
                            </Typography>
                            <Box className="flex gap-2">
                                {DATE_FORMAT_OPTIONS.map((format) => (
                                    <button
                                        key={format.value}
                                        type="button"
                                        onClick={() =>
                                            onChangeTheme({
                                                dateFormat: format.value,
                                            })
                                        }
                                        className={pillClass(
                                            theme.dateFormat === format.value,
                                        )}
                                    >
                                        {format.label}
                                    </button>
                                ))}
                            </Box>
                        </Box>
                    </CardContent>
                </Card>
            </Box>
        </Box>
    );
};
