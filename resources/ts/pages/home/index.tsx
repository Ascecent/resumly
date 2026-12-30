import { Box, Button, Card, CardContent, Typography } from '@mui/material';
import { LogIn } from 'lucide-react';
import { route } from 'ziggy-js';

export default function Page() {
    return (
        <Box className="flex min-h-screen items-center justify-center bg-[#f6f1ec] p-6">
            <Card className="w-full max-w-md rounded-2xl">
                <CardContent className="flex flex-col gap-6 p-8!">
                    <Box className="flex flex-col gap-2">
                        <Typography variant="h4" className="font-semibold!">
                            Resumly
                        </Typography>
                        <Typography color="text.secondary">
                            Write a resume, keep other languages in step, and
                            download a plain text PDF.
                        </Typography>
                    </Box>

                    <Button
                        component="a"
                        href={route('auth.google.redirect')}
                        variant="contained"
                        fullWidth
                        startIcon={<LogIn size={18} />}
                    >
                        Continue with Google
                    </Button>
                </CardContent>
            </Card>
        </Box>
    );
}
