import { Box } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { Preview } from '@/components/resume/preview';
import type { ResumeDocument } from '@/types/resume';

interface ScaledPreviewProps {
    resume: ResumeDocument;
    paperId?: string;
    interactive?: boolean;
}

export const ScaledPreview = ({
    resume,
    paperId = 'resume-paper',
    interactive = true,
}: ScaledPreviewProps) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const paperRef = useRef<HTMLDivElement | null>(null);
    const paperWidth = resume.theme.pageSize === 'letter' ? 816 : 794;
    const minPaperHeight = resume.theme.pageSize === 'letter' ? 1056 : 1123;
    const [scale, setScale] = useState(0.75);
    const [contentHeight, setContentHeight] = useState(minPaperHeight);

    useEffect(() => {
        const container = containerRef.current;

        if (!container) {
            return;
        }

        const updateWidth = () => {
            const available = container.clientWidth;

            if (available > 0) {
                setScale(available / paperWidth);
            }
        };

        updateWidth();
        const observer = new ResizeObserver(updateWidth);
        observer.observe(container);

        return () => observer.disconnect();
    }, [paperWidth]);

    useEffect(() => {
        if (!interactive) {
            return;
        }

        const paper = paperRef.current;

        if (!paper) {
            return;
        }

        const updateHeight = () => {
            setContentHeight(Math.max(minPaperHeight, paper.scrollHeight));
        };

        updateHeight();
        const observer = new ResizeObserver(updateHeight);
        observer.observe(paper);

        return () => observer.disconnect();
    }, [interactive, minPaperHeight, resume]);

    const visibleHeight = interactive ? contentHeight : minPaperHeight;

    return (
        <Box ref={containerRef} className="w-full">
            <Box
                className={
                    interactive
                        ? 'resume-scale-frame overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/6'
                        : 'pointer-events-none mx-auto overflow-hidden bg-white select-none'
                }
                style={{
                    width: `${paperWidth * scale}px`,
                    height: `${visibleHeight * scale}px`,
                }}
            >
                <Box
                    ref={paperRef}
                    className="resume-scale-wrapper"
                    style={{
                        width: `${paperWidth}px`,
                        transform: `scale(${scale})`,
                        transformOrigin: 'top left',
                    }}
                >
                    <Preview resume={resume} paperId={paperId} />
                </Box>
            </Box>
        </Box>
    );
};
