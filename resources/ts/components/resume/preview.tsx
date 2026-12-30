import { ResumeSectionType } from '@/enums/resume-section-type';
import type { ResumeSectionTypeValue } from '@/enums/resume-section-type';
import { ResumeTemplateKey } from '@/enums/resume-template-key';
import type {
    EntryHeaderOrder,
    EntryLayout,
    ResumeDocument,
    ResumeSection,
    Wording,
} from '@/types/resume';
import { getPersonalDetailMeta } from '@/utils/personal-details-meta';
import {
    defaultMarginMm,
    formatResumeDate,
    stripHtml,
} from '@/utils/resume-format';
import { resolveResumeFontFamily } from '@/utils/resume-fonts';

interface PreviewProps {
    resume: ResumeDocument;
    paperId?: string;
}

const SIDE_SECTION_TYPES: ReadonlyArray<ResumeSectionTypeValue> = [
    ResumeSectionType.PROFILE,
    ResumeSectionType.SKILLS,
    ResumeSectionType.LANGUAGES,
    ResumeSectionType.INTERESTS,
];

const GRID_SECTION_TYPES: ReadonlyArray<ResumeSectionTypeValue> = [
    ResumeSectionType.SKILLS,
    ResumeSectionType.LANGUAGES,
    ResumeSectionType.INTERESTS,
];

const HEADER_ALIGN_CLASS: Record<'left' | 'center' | 'right', string> = {
    left: 'mb-4 flex items-start justify-between gap-4',
    center: 'mb-4 flex flex-col items-center gap-4 text-center',
    right: 'mb-4 flex flex-row-reverse items-start justify-between gap-4 text-right',
};

const TITLE_ALIGN_CLASS: Record<'left' | 'center' | 'right', string> = {
    left: 'm-0 flex flex-wrap items-baseline gap-x-3 leading-tight',
    center: 'm-0 flex flex-wrap items-baseline justify-center gap-x-3 leading-tight',
    right: 'm-0 flex flex-wrap items-baseline justify-end gap-x-3 leading-tight',
};

const CONTACT_ALIGN_CLASS: Record<'left' | 'center' | 'right', string> = {
    left: 'mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.9em] text-neutral-700',
    center: 'mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[0.9em] text-neutral-700',
    right: 'mt-2 flex flex-wrap items-center justify-end gap-x-4 gap-y-1 text-[0.9em] text-neutral-700',
};

const resolveEntryParts = (
    title: string,
    organization: string,
    url: string | null,
    order: EntryHeaderOrder,
) => {
    if (order === 'org-first' && organization) {
        return {
            primaryText: organization,
            primaryUrl: url,
            secondaryText: title,
            secondaryUrl: null as string | null,
        };
    }

    if (title) {
        return {
            primaryText: title,
            primaryUrl: null as string | null,
            secondaryText: organization,
            secondaryUrl: url,
        };
    }

    return {
        primaryText: organization || 'Untitled',
        primaryUrl: organization ? url : null,
        secondaryText: '',
        secondaryUrl: null as string | null,
    };
};

export const Preview = ({ resume, paperId = 'resume-paper' }: PreviewProps) => {
    const theme = resume.theme;
    const isLetter = theme.pageSize === 'letter';
    const paperWidth = isLetter ? 816 : 794;
    const paperMinHeight = isLetter ? 1056 : 1123;

    const basePt =
        theme.baseFontSize ?? (theme.spacing === 'compact' ? 9.5 : 10);
    const namePt = basePt + (theme.nameFontOffset ?? 8);
    const headlinePt = basePt + (theme.headlineFontOffset ?? 3.5);
    const headingPt = basePt + (theme.headingFontOffset ?? 1.5);
    const lineHeight =
        theme.lineHeight ?? (theme.spacing === 'compact' ? 1.25 : 1.38);
    const entryGap = theme.entryGap ?? (theme.spacing === 'compact' ? 8 : 12);
    const marginX = theme.marginX ?? defaultMarginMm(theme.margin);
    const marginY = theme.marginY ?? defaultMarginMm(theme.margin);

    const showPhoto =
        Boolean(resume.photoUrl) &&
        (theme.showPhoto ?? resume.templateKey !== ResumeTemplateKey.CLASSIC);
    const showContactIcons = theme.showContactIcons ?? true;
    const headerAlign = theme.headerAlign ?? 'left';
    const visible = resume.sections.filter((section) => section.visible);
    const isSidebar = theme.columns === 'sidebar';
    const side = isSidebar
        ? visible.filter((section) => SIDE_SECTION_TYPES.includes(section.type))
        : [];
    const main = isSidebar
        ? visible.filter(
              (section) => !SIDE_SECTION_TYPES.includes(section.type),
          )
        : visible;

    const contactItems = resume.personalDetails.filter((item) =>
        Boolean(item.value.trim()),
    );

    const renderSection = (section: ResumeSection) => {
        const wording = section.translation.entries;
        const visibleEntries = section.entries.filter((entry) => entry.visible);

        if (section.type === ResumeSectionType.PROFILE) {
            if (!stripHtml(section.translation.body)) {
                return null;
            }

            return (
                <section
                    key={section.id}
                    style={{ marginBottom: `${entryGap + 4}px` }}
                >
                    <div
                        className="resume-rich-html text-neutral-800"
                        dangerouslySetInnerHTML={{
                            __html: section.translation.body,
                        }}
                    />
                </section>
            );
        }

        const populatedEntries = visibleEntries.filter((entry) => {
            const text = wording.find((item) => item.id === entry.id);

            return Boolean(
                text?.title ||
                text?.organization ||
                stripHtml(text?.description ?? ''),
            );
        });

        if (populatedEntries.length === 0) {
            return null;
        }

        const headingAlign =
            (section.style.headingAlign as 'left' | 'center' | 'right') ||
            'left';
        const isGridSection = GRID_SECTION_TYPES.includes(section.type);
        const entryLayout: EntryLayout =
            section.style.entryLayout ?? theme.entryLayout ?? 'left-column';
        const headerOrder: EntryHeaderOrder =
            section.style.entryHeaderOrder ??
            theme.entryHeaderOrder ??
            'title-first';

        return (
            <section
                key={section.id}
                style={{ marginBottom: `${entryGap + 4}px` }}
            >
                <h2
                    className="mb-2 border-b-[1.5px] pb-0.5 font-bold tracking-wider uppercase"
                    style={{
                        borderColor: theme.accent,
                        color: theme.accent,
                        fontSize: `${headingPt}pt`,
                        textAlign: headingAlign,
                    }}
                >
                    {section.translation.heading}
                </h2>

                {isGridSection ? (
                    <ul
                        className="grid list-none gap-x-4 gap-y-1 p-0"
                        style={{
                            gridTemplateColumns: `repeat(${section.style.columns || 4}, minmax(0, 1fr))`,
                        }}
                    >
                        {populatedEntries.map((entry) => {
                            const text = wording.find(
                                (item) => item.id === entry.id,
                            );

                            return (
                                <li
                                    key={entry.id}
                                    className="flex items-baseline gap-2"
                                >
                                    <span style={{ color: theme.accent }}>
                                        •
                                    </span>
                                    <span>
                                        {text?.title}
                                        {entry.level ? (
                                            <span className="text-neutral-600">
                                                {' '}
                                                — {entry.level}
                                            </span>
                                        ) : null}
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                ) : (
                    <div
                        className="flex flex-col"
                        style={{ gap: `${entryGap}px` }}
                    >
                        {populatedEntries.map((entry) => {
                            const text: Wording | undefined = wording.find(
                                (item) => item.id === entry.id,
                            );
                            const startText = formatResumeDate(
                                entry.startDate,
                                theme.dateFormat,
                            );
                            const endText = entry.isCurrent
                                ? resume.presentLabel
                                : formatResumeDate(
                                      entry.endDate,
                                      theme.dateFormat,
                                  );
                            const dates = [startText, endText]
                                .filter(Boolean)
                                .join(' – ');
                            const hasDateColumn = Boolean(
                                dates || text?.location,
                            );
                            const parts = resolveEntryParts(
                                text?.title ?? '',
                                text?.organization ?? '',
                                entry.url,
                                headerOrder,
                            );
                            const primaryNode = parts.primaryUrl ? (
                                <a
                                    href={parts.primaryUrl}
                                    className="underline"
                                >
                                    {parts.primaryText}
                                </a>
                            ) : (
                                parts.primaryText
                            );
                            const secondaryNode = parts.secondaryUrl ? (
                                <a
                                    href={parts.secondaryUrl}
                                    className="underline"
                                >
                                    {parts.secondaryText}
                                </a>
                            ) : (
                                parts.secondaryText
                            );
                            const descriptionNode =
                                text?.description &&
                                stripHtml(text.description) ? (
                                    <div
                                        className="resume-rich-html mt-1 text-neutral-800"
                                        dangerouslySetInnerHTML={{
                                            __html: text.description,
                                        }}
                                    />
                                ) : null;

                            if (entryLayout === 'right-aligned') {
                                return (
                                    <article key={entry.id} className="block">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="min-w-0 flex-1">
                                                <span className="font-bold text-neutral-900">
                                                    {primaryNode}
                                                </span>
                                                {parts.secondaryText ? (
                                                    <span className="text-neutral-800 italic">
                                                        , {secondaryNode}
                                                    </span>
                                                ) : null}
                                            </div>
                                            {hasDateColumn ? (
                                                <div className="shrink-0 text-right text-neutral-700">
                                                    {dates ? (
                                                        <div>{dates}</div>
                                                    ) : null}
                                                    {text?.location ? (
                                                        <div className="text-neutral-600">
                                                            {text.location}
                                                        </div>
                                                    ) : null}
                                                </div>
                                            ) : null}
                                        </div>
                                        {descriptionNode}
                                    </article>
                                );
                            }

                            if (entryLayout === 'two-row') {
                                return (
                                    <article key={entry.id} className="block">
                                        <div className="flex items-baseline justify-between gap-4">
                                            <span className="min-w-0 font-bold text-neutral-900">
                                                {primaryNode}
                                            </span>
                                            {dates ? (
                                                <span className="shrink-0 text-right text-neutral-700">
                                                    {dates}
                                                </span>
                                            ) : null}
                                        </div>
                                        {parts.secondaryText ||
                                        text?.location ? (
                                            <div className="flex items-baseline justify-between gap-4">
                                                <span className="min-w-0 text-neutral-800 italic">
                                                    {parts.secondaryText
                                                        ? secondaryNode
                                                        : null}
                                                </span>
                                                {text?.location ? (
                                                    <span className="shrink-0 text-right text-neutral-600">
                                                        {text.location}
                                                    </span>
                                                ) : null}
                                            </div>
                                        ) : null}
                                        {descriptionNode}
                                    </article>
                                );
                            }

                            if (entryLayout === 'stacked') {
                                const metaLine = [dates, text?.location]
                                    .filter(Boolean)
                                    .join(' · ');

                                return (
                                    <article key={entry.id} className="block">
                                        <div className="flex flex-wrap items-baseline gap-x-2">
                                            <span className="font-bold text-neutral-900">
                                                {primaryNode}
                                            </span>
                                            {parts.secondaryText ? (
                                                <span className="text-neutral-800 italic">
                                                    , {secondaryNode}
                                                </span>
                                            ) : null}
                                        </div>
                                        {metaLine ? (
                                            <div className="text-neutral-600">
                                                {metaLine}
                                            </div>
                                        ) : null}
                                        {descriptionNode}
                                    </article>
                                );
                            }

                            return (
                                <article
                                    key={entry.id}
                                    className={
                                        hasDateColumn
                                            ? 'grid grid-cols-[124px_1fr] gap-4'
                                            : 'block'
                                    }
                                >
                                    {hasDateColumn ? (
                                        <div className="text-neutral-700">
                                            {dates ? <div>{dates}</div> : null}
                                            {text?.location ? (
                                                <div className="text-neutral-600">
                                                    {text.location}
                                                </div>
                                            ) : null}
                                        </div>
                                    ) : null}

                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-baseline gap-x-2">
                                            <span className="font-bold text-neutral-900">
                                                {primaryNode}
                                            </span>
                                            {parts.secondaryText ? (
                                                <span className="text-neutral-800 italic">
                                                    , {secondaryNode}
                                                </span>
                                            ) : null}
                                        </div>
                                        {descriptionNode}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>
        );
    };

    return (
        <div
            id={paperId}
            className="bg-white text-neutral-900"
            style={{
                width: `${paperWidth}px`,
                minHeight: `${paperMinHeight}px`,
                padding: `${marginY}mm ${marginX}mm`,
                fontFamily: resolveResumeFontFamily(theme.font, theme.serif),
                fontSize: `${basePt}pt`,
                lineHeight,
            }}
        >
            <header className={HEADER_ALIGN_CLASS[headerAlign]}>
                <div className="min-w-0 flex-1">
                    <h1 className={TITLE_ALIGN_CLASS[headerAlign]}>
                        <span
                            className="font-bold text-neutral-950"
                            style={{ fontSize: `${namePt}pt` }}
                        >
                            {resume.fullName || 'Your Name'}
                        </span>
                        {resume.headline ? (
                            <span
                                className="font-normal text-neutral-700 italic"
                                style={{ fontSize: `${headlinePt}pt` }}
                            >
                                {resume.headline}
                            </span>
                        ) : null}
                    </h1>

                    {contactItems.length > 0 ? (
                        <div className={CONTACT_ALIGN_CLASS[headerAlign]}>
                            {contactItems.map((item, index) => {
                                const meta = getPersonalDetailMeta(item.type);
                                const Icon = meta.icon;
                                const href =
                                    item.url ??
                                    (/^https?:\/\//i.test(item.value)
                                        ? item.value
                                        : null);

                                return (
                                    <span
                                        key={`${item.type}-${index}`}
                                        className="inline-flex items-center gap-2"
                                    >
                                        {showContactIcons ? (
                                            <span
                                                style={{ color: theme.accent }}
                                            >
                                                <Icon size={11} />
                                            </span>
                                        ) : null}
                                        {href ? (
                                            <a
                                                href={href}
                                                className="text-inherit no-underline hover:underline"
                                            >
                                                {item.value}
                                            </a>
                                        ) : (
                                            <span>{item.value}</span>
                                        )}
                                    </span>
                                );
                            })}
                        </div>
                    ) : null}
                </div>

                {showPhoto ? (
                    <img
                        src={resume.photoUrl ?? ''}
                        alt=""
                        className="h-16 w-16 shrink-0 rounded-full object-cover"
                    />
                ) : null}
            </header>

            {isSidebar ? (
                <div className="grid grid-cols-[210px_1fr] gap-6">
                    <div>{side.map(renderSection)}</div>
                    <div>{main.map(renderSection)}</div>
                </div>
            ) : (
                main.map(renderSection)
            )}
        </div>
    );
};
