import { router, usePage } from '@inertiajs/react';
import { Avatar, Box, Button, Typography } from '@mui/material';
import { FileText, LogOut, Plus } from 'lucide-react';
import { useState } from 'react';
import { route } from 'ziggy-js';
import { ResumeCard } from '@/pages/resumes/partials/resume-card';
import type { ResumeListItem } from '@/types/resume';

interface PageProps {
    resumes: ResumeListItem[];
}

export default function Page({ resumes }: PageProps) {
    const { auth } = usePage().props;
    const [creating, setCreating] = useState(false);

    const handleCreate = () => {
        setCreating(true);
        router.post(
            route('resumes.store'),
            {},
            {
                onFinish: () => {
                    setCreating(false);
                },
            },
        );
    };

    const handleLogout = () => {
        router.post(route('logout'));
    };

    const user = auth.user;

    return (
        <Box className="min-h-screen bg-[#f4f3ef]">
            <Box className="mx-auto flex max-w-[1440px] flex-col gap-6 px-6 py-8 lg:flex-row">
                <Box
                    component="aside"
                    className="flex w-full shrink-0 flex-col justify-between gap-6 rounded-2xl bg-[#eae7e0] p-6 lg:min-h-[600px] lg:w-64 lg:self-start"
                >
                    <Box className="flex flex-col gap-6">
                        <Box className="flex items-center gap-2 px-2 pt-2">
                            <Box className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-[#ec1c79] to-[#ff6b57] text-base font-bold text-white shadow-xs">
                                R
                            </Box>
                            <Typography className="text-xl! font-bold! tracking-tight! text-neutral-950!">
                                Resumly
                            </Typography>
                        </Box>

                        <Box component="nav" className="flex flex-col gap-2">
                            <Box className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-[15px] font-semibold text-neutral-950 shadow-2xs">
                                <FileText size={18} />
                                <span>Resumes</span>
                            </Box>
                        </Box>
                    </Box>

                    <Box className="flex flex-col gap-2 border-t border-black/8 pt-4">
                        {user ? (
                            <Box className="flex items-center gap-2 px-2">
                                <Avatar
                                    src={user.avatar ?? undefined}
                                    alt={user.name}
                                    className="h-9 w-9 text-sm"
                                >
                                    {user.name.slice(0, 1).toUpperCase()}
                                </Avatar>
                                <Box className="min-w-0 flex-1">
                                    <Typography className="truncate text-sm! font-semibold! text-neutral-950!">
                                        {user.name}
                                    </Typography>
                                    <Typography className="truncate text-xs! text-neutral-600!">
                                        {user.email}
                                    </Typography>
                                </Box>
                            </Box>
                        ) : null}

                        <Button
                            variant="text"
                            color="inherit"
                            fullWidth
                            onClick={handleLogout}
                            startIcon={<LogOut size={18} />}
                            className="justify-start! rounded-xl! px-2! text-[15px]! text-neutral-800!"
                        >
                            Sign out
                        </Button>
                    </Box>
                </Box>

                <Box
                    component="main"
                    className="flex min-w-0 flex-1 flex-col gap-6"
                >
                    <Box className="flex flex-col gap-2">
                        <Typography
                            variant="h3"
                            className="text-3xl! font-extrabold! tracking-tight! text-neutral-950!"
                        >
                            My Resumes
                        </Typography>
                        <Typography className="text-[15px]! text-neutral-600!">
                            Build ATS-safe resumes, customize layouts, and keep
                            language versions in sync.
                        </Typography>
                    </Box>

                    <Box className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        <button
                            type="button"
                            disabled={creating}
                            onClick={handleCreate}
                            className="group flex aspect-[1/1.414] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-neutral-300 bg-transparent text-neutral-700 transition-colors hover:border-neutral-400 hover:bg-white/60 hover:text-neutral-950 disabled:opacity-60"
                        >
                            <Plus size={28} />
                            <span className="text-base font-semibold">
                                {creating ? 'Creating…' : 'New resume'}
                            </span>
                        </button>

                        {resumes.map((resume) => (
                            <ResumeCard key={resume.id} resume={resume} />
                        ))}
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}
