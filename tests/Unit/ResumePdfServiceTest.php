<?php

declare(strict_types=1);

use App\Enums\ResumeSectionTypeEnum;
use App\Enums\ResumeTemplateKeyEnum;
use App\Models\Resume;
use App\Models\ResumeLocale;
use App\Models\ResumeSection;
use App\Models\ResumeSectionTranslation;
use App\Services\ResumeDocumentService;
use App\Services\ResumePdfService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Process;

function makeInMemoryResumeWithFont(string $font, bool $serif = false): Resume
{
    $resume = new Resume([
        'title' => 'Font Verification Resume',
        'template_key' => ResumeTemplateKeyEnum::MODERN,
        'theme' => array_merge(ResumeTemplateKeyEnum::MODERN->theme(), [
            'font' => $font,
            'serif' => $serif,
        ]),
        'master_locale' => 'en',
        'auto_sync_translations' => false,
        'personal_details' => [
            ['type' => 'email', 'value' => 'jane@example.com', 'url' => null],
        ],
    ]);
    $resume->id = '01JTESTRESUME0000000000000';

    $locale = new ResumeLocale([
        'locale' => 'en',
        'is_master' => true,
        'full_name' => 'Jane Doe',
        'headline' => 'Principal Software Engineer',
        'sync' => [],
    ]);

    $section = new ResumeSection([
        'type' => ResumeSectionTypeEnum::PROFILE,
        'position' => 0,
        'visible' => true,
        'style' => [],
        'entries' => [],
    ]);
    $section->id = '01JTESTSECTION000000000000';

    $translation = new ResumeSectionTranslation([
        'locale' => 'en',
        'heading' => 'Profile',
        'body' => '<p>Building <strong>reliable</strong> distributed systems.</p>',
        'entries' => [],
        'sync' => [],
    ]);

    $section->setRelation('translations', new Collection([$translation]));
    $resume->setRelation('locales', new Collection([$locale]));
    $resume->setRelation('sections', new Collection([$section]));

    return $resume;
}

it('embeds self-hosted woff2 font faces for selected serif, sans, and mono fonts', function (string $font, bool $serif, string $expectedFallback) {
    $service = new ResumePdfService;
    $resume = makeInMemoryResumeWithFont($font, $serif);
    $document = app(ResumeDocumentService::class)->build($resume, 'en');

    $reflection = new ReflectionMethod(ResumePdfService::class, 'buildViewData');
    /** @var array<string, mixed> $viewData */
    $viewData = $reflection->invoke($service, $resume, $document);

    expect($viewData['fontFamily'])->toContain("'{$font}'")
        ->and($viewData['fontFamily'])->toContain($expectedFallback)
        ->and($viewData['fontFaceCss'])->toContain("font-family: '{$font}';")
        ->and($viewData['fontFaceCss'])->toContain('data:font/woff2;base64,')
        ->and($viewData['fontFaceCss'])->toContain('font-style: italic;')
        ->and($viewData['fontFaceCss'])->toContain('font-weight: 700;');
})->with([
    'serif font' => ['Lora', true, 'serif'],
    'sans font' => ['Inter', false, 'sans-serif'],
    'mono font' => ['JetBrains Mono', false, 'monospace'],
]);

it('embeds the selected custom font into the exported pdf binary', function () {
    $chrome = trim(Process::run(['which', 'google-chrome'])->output());

    if ($chrome === '') {
        $this->markTestSkipped('google-chrome not available in this environment.');
    }

    $resume = makeInMemoryResumeWithFont('Lora', true);
    $result = (new ResumePdfService)->render($resume, 'en');

    expect($result['filename'])->toBe('font-verification-resume-en.pdf')
        ->and(str_starts_with($result['bytes'], '%PDF-'))->toBeTrue()
        ->and($result['bytes'])->toContain('Lora');
});
