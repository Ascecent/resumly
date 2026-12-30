import inertia from '@inertiajs/vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { bunny } from 'laravel-vite-plugin/fonts';
import { defineConfig, lazyPlugins } from 'vite-plus';

export default defineConfig({
    plugins: lazyPlugins(() => [
        laravel({
            input: ['resources/css/app.css', 'resources/ts/app.tsx'],
            refresh: true,
            fonts: [
                bunny('Instrument Sans', {
                    weights: [400, 500, 600, 700],
                    styles: ['normal', 'italic'],
                    subsets: ['latin', 'latin-ext'],
                    preload: [
                        { weight: 400, style: 'normal' },
                        { weight: 500, style: 'normal' },
                        { weight: 600, style: 'normal' },
                    ],
                    optimizedFallbacks: false,
                }),
                bunny('Inter', {
                    weights: [400, 500, 600, 700],
                    styles: ['normal', 'italic'],
                    subsets: ['latin', 'latin-ext'],
                    preload: false,
                    optimizedFallbacks: false,
                }),
                bunny('Lato', {
                    weights: [400, 700],
                    styles: ['normal', 'italic'],
                    subsets: ['latin', 'latin-ext'],
                    preload: false,
                    optimizedFallbacks: false,
                }),
                bunny('Source Sans 3', {
                    weights: [400, 600, 700],
                    styles: ['normal', 'italic'],
                    subsets: ['latin', 'latin-ext'],
                    preload: false,
                    optimizedFallbacks: false,
                }),
                bunny('DM Sans', {
                    weights: [400, 500, 700],
                    styles: ['normal', 'italic'],
                    subsets: ['latin', 'latin-ext'],
                    preload: false,
                    optimizedFallbacks: false,
                }),
                bunny('Plus Jakarta Sans', {
                    weights: [400, 500, 600, 700],
                    styles: ['normal', 'italic'],
                    subsets: ['latin', 'latin-ext'],
                    preload: false,
                    optimizedFallbacks: false,
                }),
                bunny('Source Serif 4', {
                    weights: [400, 600, 700],
                    styles: ['normal', 'italic'],
                    subsets: ['latin', 'latin-ext'],
                    preload: false,
                    optimizedFallbacks: false,
                }),
                bunny('Merriweather', {
                    weights: [400, 700],
                    styles: ['normal', 'italic'],
                    subsets: ['latin', 'latin-ext'],
                    preload: false,
                    optimizedFallbacks: false,
                }),
                bunny('Lora', {
                    weights: [400, 600, 700],
                    styles: ['normal', 'italic'],
                    subsets: ['latin', 'latin-ext'],
                    preload: false,
                    optimizedFallbacks: false,
                }),
                bunny('EB Garamond', {
                    weights: [400, 600, 700],
                    styles: ['normal', 'italic'],
                    subsets: ['latin', 'latin-ext'],
                    preload: false,
                    optimizedFallbacks: false,
                }),
                bunny('Playfair Display', {
                    weights: [400, 600, 700],
                    styles: ['normal', 'italic'],
                    subsets: ['latin', 'latin-ext'],
                    preload: false,
                    optimizedFallbacks: false,
                }),
                bunny('JetBrains Mono', {
                    weights: [400, 500, 700],
                    styles: ['normal', 'italic'],
                    subsets: ['latin', 'latin-ext'],
                    preload: false,
                    optimizedFallbacks: false,
                }),
            ],
        }),
        inertia(),
        react({ compiler: true }),
        tailwindcss(),
    ]),
    resolve: {
        alias: {
            // laravel-vite-plugin defaults `@` to `/resources/js`
            '@': '/resources/ts',
        },
    },
    server: {
        watch: {
            ignored: [
                '**/.agents/**',
                '**/.claude/**',
                '**/.cursor/**',
                '**/.junie/**',
                '**/vendor/**',
            ],
        },
    },
    lint: {
        ignorePatterns: [
            'vendor/**',
            'node_modules/**',
            'public/**',
            'bootstrap/ssr/**',
            'tailwind.config.js',
            'resources/ts/actions/**',
            'resources/ts/routes/**',
        ],
        options: {
            denyWarnings: true,
            typeAware: true,
        },
    },
    fmt: {
        printWidth: 80,
        tabWidth: 4,
        singleQuote: true,
        semi: true,
        singleAttributePerLine: false,
        htmlWhitespaceSensitivity: 'css',
        ignorePatterns: [
            '.github/**',
            'composer.json',
            'resources/views/mail/*',
        ],
        sortTailwindcss: {
            functions: ['clsx', 'cn', 'cva'],
            stylesheet: 'resources/css/app.css',
        },
    },
});
