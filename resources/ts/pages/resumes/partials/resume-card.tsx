import { Link, router } from '@inertiajs/react';
import {
    Box,
    Button,
    Dialog,
    DialogContent,
    IconButton,
    Menu,
    MenuItem,
    Typography,
} from '@mui/material';
import { ExternalLink, MoreVertical, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { route } from 'ziggy-js';
import { DialogHeader } from '@/components/dialog-header';
import { ScaledPreview } from '@/components/resume/scaled-preview';
import { useDialog } from '@/hooks/use-dialog';
import { dayjs } from '@/lib/dayjs';
import type { ResumeListItem } from '@/types/resume';

interface ResumeCardProps {
    resume: ResumeListItem;
}

export const ResumeCard = ({ resume }: ResumeCardProps) => {
    const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
    const confirmDialog = useDialog();
    const [deleting, setDeleting] = useState(false);

    const resumeUrl = route('resumes.show', { resume: resume.id });

    const handleOpenMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        event.stopPropagation();
        setMenuAnchor(event.currentTarget);
    };

    const handleCloseMenu = () => {
        setMenuAnchor(null);
    };

    const handleOpenEditor = () => {
        handleCloseMenu();
        router.visit(resumeUrl);
    };

    const handleOpenConfirm = () => {
        setMenuAnchor(null);
        confirmDialog.openDialog();
    };

    const handleCloseConfirm = () => {
        if (deleting) {
            return;
        }

        confirmDialog.closeDialog();
    };

    const handleDelete = () => {
        setDeleting(true);
        router.delete(route('resumes.destroy', { resume: resume.id }), {
            onFinish: () => {
                setDeleting(false);
                confirmDialog.closeDialog();
            },
        });
    };

    const pageSizeLabel = resume.pageSize === 'letter' ? 'US Letter' : 'A4';
    const editedLabel = resume.updatedAt
        ? `edited ${dayjs(resume.updatedAt).fromNow()}`
        : 'just created';

    return (
        <Box className="flex flex-col gap-2">
            <Link
                href={resumeUrl}
                className="group block overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-black/6 transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
                <Box className="aspect-[1/1.414] w-full overflow-hidden">
                    <ScaledPreview
                        resume={resume.preview}
                        paperId={undefined}
                        interactive={false}
                    />
                </Box>
            </Link>

            <Box className="flex items-start justify-between gap-2 px-2">
                <Link href={resumeUrl} className="min-w-0 flex-1">
                    <Typography className="truncate text-base! font-bold! text-neutral-950!">
                        {resume.title}
                    </Typography>
                    <Typography className="truncate text-sm! text-neutral-600!">
                        {editedLabel} · {pageSizeLabel}
                    </Typography>
                </Link>

                <IconButton
                    size="small"
                    aria-label="Resume actions"
                    onClick={handleOpenMenu}
                    className="rounded-lg! p-2! text-neutral-600!"
                >
                    <MoreVertical size={18} />
                </IconButton>
            </Box>

            <Menu
                anchorEl={menuAnchor}
                open={Boolean(menuAnchor)}
                onClose={handleCloseMenu}
            >
                <MenuItem onClick={handleOpenEditor} className="gap-2!">
                    <ExternalLink size={16} />
                    Open editor
                </MenuItem>
                <MenuItem
                    onClick={handleOpenConfirm}
                    className="gap-2! text-red-600!"
                >
                    <Trash2 size={16} />
                    Delete
                </MenuItem>
            </Menu>

            <Dialog
                open={confirmDialog.isOpen}
                onClose={handleCloseConfirm}
                maxWidth="xs"
                fullWidth
            >
                <DialogHeader
                    title="Delete resume?"
                    disabled={deleting}
                    onClose={handleCloseConfirm}
                />
                <DialogContent className="flex flex-col gap-4">
                    <Typography className="text-[15px]! text-neutral-600!">
                        This permanently removes “{resume.title}” and all of its
                        language versions.
                    </Typography>
                    <Box className="mt-4 flex w-full gap-4">
                        <Button
                            fullWidth
                            variant="outlined"
                            disabled={deleting}
                            onClick={handleCloseConfirm}
                            startIcon={<X size={18} />}
                        >
                            Cancel
                        </Button>
                        <Button
                            fullWidth
                            color="error"
                            variant="contained"
                            disabled={deleting}
                            onClick={handleDelete}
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
