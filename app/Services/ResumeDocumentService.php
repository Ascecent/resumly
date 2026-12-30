<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\LocaleCodeEnum;
use App\Enums\ResumeSectionTypeEnum;
use App\Enums\ResumeTemplateKeyEnum;
use App\Models\Resume;
use App\Models\ResumeLocale;
use App\Models\ResumeSection;
use Illuminate\Support\Facades\Storage;

final class ResumeDocumentService
{
    /**
     * @return array<string, mixed>
     */
    public function build(Resume $resume, ?string $locale = null): array
    {
        $resume->loadMissing(['locales', 'sections.translations']);
        $active = $locale !== null && $resume->locales->contains('locale', $locale)
            ? $locale
            : $resume->master_locale;
        $plan = app(ResumeTranslationPlan::class);
        $activeRow = $resume->locales->firstWhere('locale', $active);

        return [
            'id' => $resume->id,
            'title' => $resume->title,
            'templateKey' => $resume->template_key->value,
            'theme' => $resume->theme,
            'masterLocale' => $resume->master_locale,
            'autoSyncTranslations' => $resume->auto_sync_translations,
            'personalDetails' => array_map(
                static fn (array $item): array => [
                    'type' => $item['type'],
                    'value' => $item['value'],
                    'url' => $item['url'] !== null && $item['url'] !== '' ? $item['url'] : null,
                ],
                $resume->personal_details ?? [
                    ['type' => 'email', 'value' => '', 'url' => null],
                    ['type' => 'phone', 'value' => '', 'url' => null],
                    ['type' => 'location', 'value' => '', 'url' => null],
                ],
            ),
            'photoUrl' => $resume->photo_path ? Storage::disk('public')->url($resume->photo_path) : null,
            'activeLocale' => $active,
            'presentLabel' => LocaleCodeEnum::tryFrom($active)?->presentLabel() ?? 'Present',
            'fullName' => $activeRow !== null ? ($activeRow->full_name ?? '') : '',
            'headline' => $activeRow !== null ? ($activeRow->headline ?? '') : '',
            'headerSync' => $activeRow !== null ? ($activeRow->sync ?? []) : [],
            'locales' => $resume->locales->map(fn (ResumeLocale $row): array => [
                'locale' => $row->locale,
                'label' => LocaleCodeEnum::tryFrom($row->locale)?->getLabel() ?? $row->locale,
                'isMaster' => $row->locale === $resume->master_locale,
                'fullName' => $row->full_name ?? '',
                'headline' => $row->headline ?? '',
                'staleCount' => $this->staleForLocale($resume, $row, $plan),
            ])->values()->all(),
            'availableLocales' => array_map(
                fn (LocaleCodeEnum $code): array => ['locale' => $code->value, 'label' => $code->getLabel()],
                LocaleCodeEnum::cases(),
            ),
            'sectionTypes' => array_map(
                fn (ResumeSectionTypeEnum $type): array => [
                    'value' => $type->value,
                    'label' => $type->getLabel(),
                    'usesLevel' => $type->usesLevel(),
                    'usesDescription' => $type->usesDescription(),
                    'usesDates' => $type->usesDates(),
                ],
                ResumeSectionTypeEnum::cases(),
            ),
            'templates' => ResumeTemplateKeyEnum::presets(),
            'sections' => $resume->sections->map(function (ResumeSection $section) use ($active, $plan, $resume): array {
                $translation = $section->translations->firstWhere('locale', $active);
                $shared = $section->entries ?? [];
                $wording = $plan->alignEntries($shared, $translation !== null ? ($translation->entries ?? []) : []);

                return [
                    'id' => $section->id,
                    'type' => $section->type->value,
                    'position' => $section->position,
                    'visible' => $section->visible,
                    'style' => $section->style ?? ['headingAlign' => 'left', 'columns' => 1],
                    'entries' => array_map(fn (array $entry): array => [
                        'id' => $entry['id'],
                        'position' => $entry['position'] ?? 0,
                        'startDate' => $entry['start_date'] ?? null,
                        'endDate' => $entry['end_date'] ?? null,
                        'isCurrent' => (bool) ($entry['is_current'] ?? false),
                        'url' => $entry['url'] ?? null,
                        'level' => $entry['level'] ?? null,
                        'visible' => (bool) ($entry['visible'] ?? true),
                    ], $shared),
                    'translation' => [
                        'heading' => $translation !== null
                            ? ($translation->heading ?? $section->type->defaultHeading($resume->master_locale))
                            : $section->type->defaultHeading($resume->master_locale),
                        'body' => $translation !== null ? ($translation->body ?? '') : '',
                        'entries' => $wording,
                        'sync' => $translation !== null ? ($translation->sync ?? []) : [],
                    ],
                ];
            })->values()->all(),
        ];
    }

    public function staleCount(Resume $resume): int
    {
        $resume->loadMissing(['locales', 'sections.translations']);
        $plan = app(ResumeTranslationPlan::class);

        return $resume->locales
            ->reject(fn (ResumeLocale $row): bool => $row->locale === $resume->master_locale)
            ->sum(fn (ResumeLocale $row): int => $this->staleForLocale($resume, $row, $plan));
    }

    private function staleForLocale(Resume $resume, ResumeLocale $row, ResumeTranslationPlan $plan): int
    {
        if ($row->locale === $resume->master_locale) {
            return 0;
        }

        $master = $resume->locales->firstWhere('locale', $resume->master_locale);
        $count = count($plan->staleUnlocked([
            'full_name' => $master !== null ? (string) ($master->full_name ?? '') : '',
            'headline' => $master !== null ? (string) ($master->headline ?? '') : '',
        ], $row->sync ?? []));

        foreach ($resume->sections as $section) {
            $masterTranslation = $section->translations->firstWhere('locale', $resume->master_locale);
            $target = $section->translations->firstWhere('locale', $row->locale);

            if ($masterTranslation === null) {
                continue;
            }

            $fields = $plan->fieldsFrom([
                'heading' => $masterTranslation->heading,
                'body' => $masterTranslation->body,
                'entries' => $plan->alignEntries($section->entries ?? [], $masterTranslation->entries ?? []),
            ]);

            $count += count($plan->staleUnlocked($fields, $target !== null ? ($target->sync ?? []) : []));
        }

        return $count;
    }
}
