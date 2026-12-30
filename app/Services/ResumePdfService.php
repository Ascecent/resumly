<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Resume;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

class ResumePdfService
{
    private const array SERIF_FONTS = [
        'Source Serif 4',
        'Merriweather',
        'Lora',
        'EB Garamond',
        'Playfair Display',
        'Georgia',
        'Palatino',
    ];

    private const array MONO_FONTS = [
        'JetBrains Mono',
    ];

    /**
     * @return array{bytes: string, filename: string}
     */
    public function render(Resume $resume, ?string $locale = null): array
    {
        $document = app(ResumeDocumentService::class)->build($resume, $locale);
        $html = view('resumes.pdf', $this->buildViewData($resume, $document))->render();
        $bytes = $this->renderHtmlToPdf($html);

        $slug = Str::slug((string) ($document['title'] ?? 'resume')) ?: 'resume';
        $activeLocale = (string) ($document['activeLocale'] ?? $resume->master_locale);

        return [
            'bytes' => $bytes,
            'filename' => sprintf('%s-%s.pdf', $slug, $activeLocale),
        ];
    }

    /**
     * @param  array<string, mixed>  $document
     * @return array<string, mixed>
     */
    private function buildViewData(Resume $resume, array $document): array
    {
        /** @var array<string, mixed> $theme */
        $theme = is_array($document['theme'] ?? null) ? $document['theme'] : [];
        $spacing = (string) ($theme['spacing'] ?? 'normal');
        $margin = (string) ($theme['margin'] ?? 'normal');

        $basePt = (float) ($theme['baseFontSize'] ?? ($spacing === 'compact' ? 9.5 : 10));
        $namePt = $basePt + (float) ($theme['nameFontOffset'] ?? 8);
        $headlinePt = $basePt + (float) ($theme['headlineFontOffset'] ?? 3.5);
        $headingPt = $basePt + (float) ($theme['headingFontOffset'] ?? 1.5);
        $lineHeight = (float) ($theme['lineHeight'] ?? ($spacing === 'compact' ? 1.25 : 1.38));
        $entryGap = (int) ($theme['entryGap'] ?? ($spacing === 'compact' ? 8 : 12));
        $defaultMargin = $margin === 'compact' ? 10 : ($margin === 'wide' ? 18 : 13);
        $marginX = (int) ($theme['marginX'] ?? $defaultMargin);
        $marginY = (int) ($theme['marginY'] ?? $defaultMargin);
        $pageSize = ($theme['pageSize'] ?? 'a4') === 'letter' ? 'letter' : 'A4';
        $dateFormat = (string) ($theme['dateFormat'] ?? 'MM/YYYY');
        $accent = (string) ($theme['accent'] ?? '#1f2937');

        $rawFont = is_string($theme['font'] ?? null) ? trim($theme['font']) : '';
        $selectedFont = $this->sanitizeFontName(
            $rawFont !== '' ? $rawFont : (! empty($theme['serif']) ? 'Source Serif 4' : 'Instrument Sans'),
        );
        $fontFamily = $this->buildFontStack($selectedFont, ! empty($theme['serif']));
        $fontFaceCss = $this->buildFontFaceCss($selectedFont);
        $fontFallbackUrl = $fontFaceCss === '' ? $this->buildBunnyFallbackUrl($selectedFont) : null;

        $headerAlign = (string) ($theme['headerAlign'] ?? 'left');
        $showContactIcons = (bool) ($theme['showContactIcons'] ?? true);
        $isSidebar = ($theme['columns'] ?? 'single') === 'sidebar';

        $photoDataUri = $this->photoDataUri($resume);
        $showPhoto = $photoDataUri !== null
            && (bool) ($theme['showPhoto'] ?? (($document['templateKey'] ?? '') !== 'classic'));

        /** @var list<array{type: string, value: string, url: string|null}> $rawDetails */
        $rawDetails = is_array($document['personalDetails'] ?? null) ? $document['personalDetails'] : [];
        $contactItems = [];

        foreach ($rawDetails as $detail) {
            $value = trim($detail['value']);

            if ($value === '') {
                continue;
            }

            $url = $detail['url'] !== null && trim($detail['url']) !== ''
                ? trim($detail['url'])
                : (preg_match('/^https?:\/\//i', $value) === 1 ? $value : null);

            $contactItems[] = [
                'type' => $detail['type'],
                'value' => $value,
                'href' => $url,
            ];
        }

        /** @var list<array<string, mixed>> $allSections */
        $allSections = is_array($document['sections'] ?? null) ? $document['sections'] : [];
        $presentLabel = is_string($document['presentLabel'] ?? null) && $document['presentLabel'] !== ''
            ? $document['presentLabel']
            : 'Present';
        $defaultEntryLayout = is_string($theme['entryLayout'] ?? null) ? $theme['entryLayout'] : 'left-column';
        $defaultHeaderOrder = is_string($theme['entryHeaderOrder'] ?? null) ? $theme['entryHeaderOrder'] : 'title-first';
        $preparedSections = [];

        foreach ($allSections as $section) {
            if (empty($section['visible'])) {
                continue;
            }

            $prepared = $this->prepareSection(
                $section,
                $dateFormat,
                $presentLabel,
                $defaultEntryLayout,
                $defaultHeaderOrder,
            );

            if ($prepared !== null) {
                $preparedSections[] = $prepared;
            }
        }

        $sideTypes = ['profile', 'skills', 'languages', 'interests'];
        $sideSections = $isSidebar
            ? array_values(array_filter($preparedSections, fn (array $s): bool => in_array($s['type'], $sideTypes, true)))
            : [];
        $mainSections = $isSidebar
            ? array_values(array_filter($preparedSections, fn (array $s): bool => ! in_array($s['type'], $sideTypes, true)))
            : $preparedSections;

        return [
            'title' => (string) ($document['title'] ?? 'Resume'),
            'fullName' => (string) ($document['fullName'] ?? ''),
            'headline' => (string) ($document['headline'] ?? ''),
            'pageSize' => $pageSize,
            'basePt' => $basePt,
            'namePt' => $namePt,
            'headlinePt' => $headlinePt,
            'headingPt' => $headingPt,
            'lineHeight' => $lineHeight,
            'entryGap' => $entryGap,
            'marginX' => $marginX,
            'marginY' => $marginY,
            'accent' => $accent,
            'fontFamily' => $fontFamily,
            'fontFaceCss' => $fontFaceCss,
            'fontFallbackUrl' => $fontFallbackUrl,
            'headerAlign' => $headerAlign,
            'showPhoto' => $showPhoto,
            'photoDataUri' => $photoDataUri,
            'showContactIcons' => $showContactIcons,
            'contactItems' => $contactItems,
            'isSidebar' => $isSidebar,
            'sideSections' => $sideSections,
            'mainSections' => $mainSections,
        ];
    }

    private function sanitizeFontName(string $font): string
    {
        $clean = trim((string) preg_replace('/[^a-zA-Z0-9\s\-]/', '', $font));

        return $clean !== '' ? $clean : 'Instrument Sans';
    }

    private function buildFontStack(string $font, bool $legacySerif): string
    {
        if (in_array($font, self::MONO_FONTS, true)) {
            return "'{$font}', ui-monospace, SFMono-Regular, Menlo, monospace";
        }

        if (in_array($font, self::SERIF_FONTS, true) || ($legacySerif && $font === '')) {
            return "'{$font}', Georgia, 'Times New Roman', serif";
        }

        return "'{$font}', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";
    }

    private function buildFontFaceCss(string $fontFamily): string
    {
        $manifestPath = public_path('build/fonts-manifest.json');

        if (! File::exists($manifestPath)) {
            return '';
        }

        /** @var mixed $decoded */
        $decoded = json_decode(File::get($manifestPath), true);

        if (! is_array($decoded) || ! is_array($decoded['families'] ?? null)) {
            return '';
        }

        $matchedFamily = null;

        foreach ($decoded['families'] as $entry) {
            if (is_array($entry) && ($entry['family'] ?? null) === $fontFamily) {
                $matchedFamily = $entry;

                break;
            }
        }

        if ($matchedFamily === null || ! is_array($matchedFamily['variants'] ?? null)) {
            return '';
        }

        $rules = [];

        foreach ($matchedFamily['variants'] as $variantKey => $variant) {
            if (! is_string($variantKey) || ! is_array($variant) || ! is_array($variant['files'] ?? null)) {
                continue;
            }

            $parts = explode(':', $variantKey, 2);
            $weight = $parts[0] !== '' ? $parts[0] : '400';
            $style = $parts[1] ?? 'normal';

            foreach ($variant['files'] as $file) {
                if (! is_array($file) || ($file['format'] ?? null) !== 'woff2' || ! is_string($file['file'] ?? null)) {
                    continue;
                }

                $assetPath = public_path('build/'.ltrim($file['file'], '/'));

                if (! File::exists($assetPath)) {
                    continue;
                }

                $base64 = base64_encode(File::get($assetPath));
                $unicodeLine = is_string($file['unicodeRange'] ?? null) && $file['unicodeRange'] !== ''
                    ? "\n  unicode-range: {$file['unicodeRange']};"
                    : '';

                $rules[] = "@font-face {\n"
                    ."  font-family: '{$fontFamily}';\n"
                    ."  font-style: {$style};\n"
                    ."  font-weight: {$weight};\n"
                    ."  font-display: block;\n"
                    ."  src: url('data:font/woff2;base64,{$base64}') format('woff2');{$unicodeLine}\n"
                    .'}';
            }
        }

        return implode("\n", $rules);
    }

    private function buildBunnyFallbackUrl(string $fontFamily): ?string
    {
        if (in_array($fontFamily, ['Georgia', 'Palatino'], true)) {
            return null;
        }

        $slug = Str::slug($fontFamily);

        return "https://fonts.bunny.net/css?family={$slug}:400,400i,500,600,700,700i&display=swap";
    }

    /**
     * @param  array<string, mixed>  $section
     * @return array<string, mixed>|null
     */
    private function prepareSection(
        array $section,
        string $dateFormat,
        string $presentLabel,
        string $defaultEntryLayout,
        string $defaultHeaderOrder,
    ): ?array {
        $type = (string) ($section['type'] ?? '');
        /** @var array<string, mixed> $translation */
        $translation = is_array($section['translation'] ?? null) ? $section['translation'] : [];
        /** @var array<string, mixed> $style */
        $style = is_array($section['style'] ?? null) ? $section['style'] : [];
        $entryLayout = is_string($style['entryLayout'] ?? null) && $style['entryLayout'] !== ''
            ? $style['entryLayout']
            : $defaultEntryLayout;
        $headerOrder = is_string($style['entryHeaderOrder'] ?? null) && $style['entryHeaderOrder'] !== ''
            ? $style['entryHeaderOrder']
            : $defaultHeaderOrder;

        if ($type === 'profile') {
            $body = (string) ($translation['body'] ?? '');

            if (trim(strip_tags($body)) === '') {
                return null;
            }

            return [
                'type' => 'profile',
                'heading' => (string) ($translation['heading'] ?? ''),
                'body' => $body,
                'headingAlign' => (string) ($style['headingAlign'] ?? 'left'),
                'columns' => 1,
                'isGrid' => false,
                'entryLayout' => $entryLayout,
                'entries' => [],
            ];
        }

        /** @var list<array<string, mixed>> $entries */
        $entries = is_array($section['entries'] ?? null) ? $section['entries'] : [];
        /** @var list<array<string, mixed>> $wordingList */
        $wordingList = is_array($translation['entries'] ?? null) ? $translation['entries'] : [];
        $wordingById = [];

        foreach ($wordingList as $word) {
            if (isset($word['id'])) {
                $wordingById[(string) $word['id']] = $word;
            }
        }

        $items = [];

        foreach ($entries as $entry) {
            if (empty($entry['visible'])) {
                continue;
            }

            $id = (string) ($entry['id'] ?? '');
            $text = $wordingById[$id] ?? [];
            $title = trim((string) ($text['title'] ?? ''));
            $organization = trim((string) ($text['organization'] ?? ''));
            $location = trim((string) ($text['location'] ?? ''));
            $description = (string) ($text['description'] ?? '');
            $hasDescription = trim(strip_tags($description)) !== '';

            if ($title === '' && $organization === '' && ! $hasDescription) {
                continue;
            }

            $start = $this->formatDate(isset($entry['startDate']) ? (string) $entry['startDate'] : null, $dateFormat);
            $end = ! empty($entry['isCurrent'])
                ? $presentLabel
                : $this->formatDate(isset($entry['endDate']) ? (string) $entry['endDate'] : null, $dateFormat);
            $dates = implode(' – ', array_filter([$start, $end], fn (string $part): bool => $part !== ''));
            $url = isset($entry['url']) && is_string($entry['url']) && trim($entry['url']) !== '' ? trim($entry['url']) : null;

            if ($headerOrder === 'org-first' && $organization !== '') {
                $primaryText = $organization;
                $primaryUrl = $url;
                $secondaryText = $title;
                $secondaryUrl = null;
            } elseif ($title !== '') {
                $primaryText = $title;
                $primaryUrl = null;
                $secondaryText = $organization;
                $secondaryUrl = $url;
            } else {
                $primaryText = $organization !== '' ? $organization : 'Untitled';
                $primaryUrl = $organization !== '' ? $url : null;
                $secondaryText = '';
                $secondaryUrl = null;
            }

            $items[] = [
                'title' => $title,
                'organization' => $organization,
                'primaryText' => $primaryText,
                'primaryUrl' => $primaryUrl,
                'secondaryText' => $secondaryText,
                'secondaryUrl' => $secondaryUrl,
                'location' => $location,
                'description' => $hasDescription ? $description : '',
                'dates' => $dates,
                'hasDateColumn' => $dates !== '' || $location !== '',
                'url' => $url,
                'level' => isset($entry['level']) && is_string($entry['level']) && trim($entry['level']) !== '' ? trim($entry['level']) : null,
            ];
        }

        if ($items === []) {
            return null;
        }

        return [
            'type' => $type,
            'heading' => (string) ($translation['heading'] ?? ''),
            'body' => '',
            'headingAlign' => (string) ($style['headingAlign'] ?? 'left'),
            'columns' => max(1, min(4, (int) ($style['columns'] ?? 4))),
            'isGrid' => in_array($type, ['skills', 'languages', 'interests'], true),
            'entryLayout' => $entryLayout,
            'entries' => $items,
        ];
    }

    private function formatDate(?string $value, string $pattern): string
    {
        if ($value === null || trim($value) === '') {
            return '';
        }

        try {
            $normalized = strlen($value) === 7 ? $value.'-01' : $value;
            $date = Carbon::parse($normalized);
        } catch (\Throwable) {
            return $value;
        }

        return match ($pattern) {
            'MMM YYYY' => $date->format('M Y'),
            'YYYY' => $date->format('Y'),
            default => $date->format('m/Y'),
        };
    }

    private function photoDataUri(Resume $resume): ?string
    {
        if (! $resume->photo_path) {
            return null;
        }

        $disk = Storage::disk('public');

        if (! $disk->exists($resume->photo_path)) {
            return null;
        }

        $contents = $disk->get($resume->photo_path);

        if ($contents === null) {
            return null;
        }

        $mime = $disk->mimeType($resume->photo_path) ?: 'image/jpeg';

        return 'data:'.$mime.';base64,'.base64_encode($contents);
    }

    private function renderHtmlToPdf(string $html): string
    {
        $binary = $this->resolveChromeBinary();
        $dir = storage_path('app/private/pdf-tmp');
        File::ensureDirectoryExists($dir);

        $token = (string) Str::ulid();
        $htmlPath = $dir.DIRECTORY_SEPARATOR.$token.'.html';
        $pdfPath = $dir.DIRECTORY_SEPARATOR.$token.'.pdf';

        File::put($htmlPath, $html);

        try {
            $result = Process::timeout(30)->run([
                $binary,
                '--headless=new',
                '--disable-gpu',
                '--no-sandbox',
                '--disable-dev-shm-usage',
                '--no-pdf-header-footer',
                '--print-to-pdf='.$pdfPath,
                'file://'.$htmlPath,
            ]);

            if ($result->failed() || ! File::exists($pdfPath)) {
                throw new RuntimeException(
                    'Failed to generate PDF: '.trim($result->errorOutput() ?: $result->output()),
                );
            }

            return File::get($pdfPath);
        } finally {
            File::delete([$htmlPath, $pdfPath]);
        }
    }

    private function resolveChromeBinary(): string
    {
        $configured = config('services.pdf.chrome_binary');

        if (is_string($configured) && trim($configured) !== '') {
            return trim($configured);
        }

        foreach (['google-chrome', 'chromium', 'chromium-browser'] as $candidate) {
            $found = trim(Process::run(['which', $candidate])->output());

            if ($found !== '') {
                return $found;
            }
        }

        throw new RuntimeException(
            'Chrome/Chromium binary not found. Set CHROME_BINARY in .env to enable PDF downloads.',
        );
    }
}
