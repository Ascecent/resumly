import { createInertiaApp } from '@inertiajs/react';
import type { ResolvedComponent } from '@inertiajs/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { Toaster } from 'sonner';
import { MUIThemeProvider } from '@/theme/provider';

const appName = import.meta.env.VITE_APP_NAME || 'Resumly';

const queryClient = new QueryClient();

const pages = import.meta.glob([
    './pages/**/*.tsx',
    '!./pages/**/partials/**',
]);

const resolvePage = async (name: string): Promise<ResolvedComponent> => {
    const candidates = [`./pages/${name}.tsx`, `./pages/${name}/index.tsx`];

    for (const path of candidates) {
        const loader = pages[path];

        if (loader) {
            const module = (await loader()) as { default: ResolvedComponent };

            return module.default;
        }
    }

    throw new Error(`Inertia page not found: ${name}`);
};

void createInertiaApp({
    progress: {
        color: '#0f766e',
    },
    resolve: resolvePage,
    strictMode: true,
    title: (title: string) => (title ? `${title} - ${appName}` : appName),
    withApp(app: React.ReactNode) {
        return (
            <StrictMode>
                <MUIThemeProvider>
                    <QueryClientProvider client={queryClient}>
                        {app}
                        <Toaster position="bottom-center" richColors />
                    </QueryClientProvider>
                </MUIThemeProvider>
            </StrictMode>
        );
    },
});
