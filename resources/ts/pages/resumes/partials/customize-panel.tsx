import { Alert, Box, Card, CardContent, Typography } from '@mui/material';
import { useState } from 'react';
import { ResumeTemplateKey } from '@/enums/resume-template-key';
import type { ResumeTemplateKeyValue } from '@/enums/resume-template-key';
import { SteppedSliderRow } from '@/pages/resumes/partials/stepped-slider-row';
import type { ResumeDocument, Theme } from '@/types/resume';

interface CustomizePanelProps {
    resume: ResumeDocument;
    onSelectTemplate: (
        templateKey: ResumeTemplateKeyValue,
        theme: Theme,
    ) => void;
    onChangeTheme: (patch: Partial<Theme>) => void;
}

const ACCENT_SWATCHES = [
    '#1f2937',
    '#9d174d',
    '#6d28d9',
    '#1d4ed8',
    '#0f766e',
    '#334155',
    '#991b1b',
];

const NAV_ITEMS = [
    { id: 'customize-templates', label: 'Templates' },
    { id: 'customize-font-size', label: 'Font Size' },
    { id: 'customize-spacing', label: 'Spacing' },
    { id: 'customize-font', label: 'Font' },
    { id: 'customize-colors', label: 'Colors' },
    { id: 'customize-document', label: 'Document' },
];

const FONT_OPTIONS = ['Instrument Sans', 'Georgia', 'Palatino'];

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

    const handleSelectA4 = () => {
        onChangeTheme({ pageSize: 'a4' });
    };

    const handleSelectLetter = () => {
        onChangeTheme({ pageSize: 'letter' });
    };

    const pillClass = (active: boolean) =>
        active
            ? 'flex-1 cursor-pointer rounded-xl bg-[#1d1836] px-4 py-2 text-sm font-semibold text-white transition-colors'
            : 'flex-1 cursor-pointer rounded-xl bg-[#f4f4f6] px-4 py-2 text-sm font-medium text-neutral-800 transition-colors hover:bg-[#e8e9ee]';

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
                                    ? 'cursor-pointer border-l-2 border-[#6d28d9] py-2 pl-4 text-left text-sm font-bold text-[#6d28d9]'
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
                                                ? 'flex cursor-pointer flex-col gap-2 rounded-xl border-2 border-[#6d28d9] bg-[#f8f5ff] p-4 text-left transition-all'
                                                : 'flex cursor-pointer flex-col gap-2 rounded-xl border border-neutral-200 bg-white p-4 text-left transition-all hover:border-neutral-400'
                                        }
                                    >
                                        <Box className="flex h-16 w-full flex-col gap-2 rounded-lg bg-[#f4f4f6] p-2">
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
                        <Box className="flex flex-wrap gap-2">
                            {FONT_OPTIONS.map((font) => (
                                <button
                                    key={font}
                                    type="button"
                                    onClick={() =>
                                        onChangeTheme({
                                            font,
                                            serif: font !== 'Instrument Sans',
                                        })
                                    }
                                    className={pillClass(theme.font === font)}
                                >
                                    {font}
                                </button>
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
