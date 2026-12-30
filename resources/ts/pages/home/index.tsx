import { Box, Card, CardContent, Typography } from '@mui/material';
import { route } from 'ziggy-js';
import { GoogleIcon } from '@/components/icons/google-icon';
import { ResumlyIcon } from '@/components/icons/resumly-icon';

export default function Page() {
    return (
        <Box className="flex min-h-screen items-center justify-center bg-[#f2f5f7] p-6">
            <Card className="w-full max-w-[460px] rounded-2xl! bg-white! shadow-sm! ring-1 ring-slate-900/5">
                <CardContent className="flex flex-col items-center gap-8 px-8! py-12!">
                    <Box className="flex flex-col items-center gap-4 text-center">
                        <ResumlyIcon size={52} />
                        <Box className="flex flex-col items-center gap-2">
                            <Typography
                                variant="h4"
                                className="text-3xl! font-extrabold! tracking-tight! text-[#0f172a]!"
                            >
                                Resumly
                            </Typography>
                            <Typography className="text-[15px]! text-neutral-600!">
                                Write a resume, keep other languages in step,
                                and download a clean text PDF.
                            </Typography>
                        </Box>
                    </Box>

                    <Box className="flex w-full flex-col gap-4">
                        <a
                            href={route('auth.google.redirect')}
                            className="relative flex w-full items-center justify-center rounded-lg border border-neutral-400 bg-white px-4 py-3 text-[15px] font-semibold text-neutral-900 transition-colors hover:border-neutral-600 hover:bg-neutral-50"
                        >
                            <span className="absolute left-4 flex items-center">
                                <GoogleIcon size={20} />
                            </span>
                            <span>Continue with Google</span>
                        </a>
                    </Box>
                </CardContent>
            </Card>
        </Box>
    );
}
