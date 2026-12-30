<?php

declare(strict_types=1);

namespace App\UseCases\Resumes;

use App\Entities\Result;
use App\Models\Resume;
use App\Models\ResumeSectionTranslation;
use App\Services\AzureTranslator;
use App\Services\ResumeTranslationPlan;

final class SyncResumeTranslationsUseCase
{
    /**
     * @param  list<string>|null  $onlyLocales
     * @return Result<null>
     */
    public static function run(
        Resume $resume,
        ?array $onlyLocales = null,
        ?string $sectionId = null,
        ?string $field = null,
        bool $force = false,
    ): Result {
        $resume->load(['locales', 'sections.translations']);
        $plan = app(ResumeTranslationPlan::class);
        $translator = app(AzureTranslator::class);
        $masterCode = $resume->master_locale;
        $masterLocale = $resume->locales->firstWhere('locale', $masterCode);

        if ($masterLocale === null) {
            return Result::success();
        }

        foreach ($resume->locales as $target) {
            if ($target->locale === $masterCode) {
                continue;
            }

            if ($onlyLocales !== null && ! in_array($target->locale, $onlyLocales, true)) {
                continue;
            }

            /** @var list<array{kind: 'header', key: 'full_name'|'headline', text: string, html: bool}|array{kind: 'section', key: string, text: string, html: bool, translation: ResumeSectionTranslation, masterFields: array<string, string>}> $jobs */
            $jobs = [];

            if ($sectionId === null && ($field === null || in_array($field, ['full_name', 'headline'], true))) {
                $headerMaster = [
                    'full_name' => (string) $masterLocale->full_name,
                    'headline' => (string) $masterLocale->headline,
                ];
                $headerFields = $field === null ? $headerMaster : [$field => $headerMaster[$field]];

                foreach ($plan->staleUnlocked($headerFields, $target->sync ?? [], $force) as $key) {
                    if ($key !== 'full_name' && $key !== 'headline') {
                        continue;
                    }

                    $jobs[] = [
                        'kind' => 'header',
                        'key' => $key,
                        'text' => $headerMaster[$key],
                        'html' => false,
                    ];
                }
            }

            foreach ($resume->sections as $section) {
                if ($sectionId !== null && $section->id !== $sectionId) {
                    continue;
                }

                $masterTranslation = $section->translations->firstWhere('locale', $masterCode);
                $targetTranslation = $section->translations->firstWhere('locale', $target->locale);

                if ($masterTranslation === null || $targetTranslation === null) {
                    continue;
                }

                $masterEntries = $plan->alignEntries($section->entries ?? [], $masterTranslation->entries ?? []);
                $targetTranslation->entries = $plan->alignEntries($section->entries ?? [], $targetTranslation->entries ?? []);
                $masterFields = $plan->fieldsFrom([
                    'heading' => $masterTranslation->heading,
                    'body' => $masterTranslation->body,
                    'entries' => $masterEntries,
                ]);

                if ($masterFields['heading'] === $section->type->defaultHeading($masterCode)) {
                    $targetTranslation->heading = $section->type->defaultHeading($target->locale);
                    $targetTranslation->sync = $plan->markTranslated($masterFields, ['heading'], $targetTranslation->sync ?? [], $force);
                    unset($masterFields['heading']);
                }

                if ($field !== null && ! in_array($field, ['full_name', 'headline'], true)) {
                    $masterFields = array_key_exists($field, $masterFields)
                        ? [$field => $masterFields[$field]]
                        : [];
                }

                if ($field !== null && in_array($field, ['full_name', 'headline'], true)) {
                    $masterFields = [];
                }

                $translatesEntries = $section->type->translatesEntries();
                $verbatimValues = [];
                $verbatimKeys = [];

                foreach ($plan->staleUnlocked($masterFields, $targetTranslation->sync ?? [], $force) as $key) {
                    if (! $translatesEntries && str_starts_with($key, 'entries.')) {
                        $verbatimValues[$key] = $masterFields[$key];
                        $verbatimKeys[] = $key;

                        continue;
                    }

                    $jobs[] = [
                        'kind' => 'section',
                        'key' => $key,
                        'text' => $masterFields[$key],
                        'html' => $plan->isHtml($key),
                        'translation' => $targetTranslation,
                        'masterFields' => $masterFields,
                    ];
                }

                if ($verbatimKeys !== []) {
                    $targetTranslation->entries = $plan->writeEntryValues(
                        $targetTranslation->entries ?? [],
                        $verbatimValues,
                    );
                    $targetTranslation->sync = $plan->markTranslated(
                        $masterFields,
                        $verbatimKeys,
                        $targetTranslation->sync ?? [],
                        $force,
                    );
                }
            }

            if ($jobs !== []) {
                $translated = $translator->translate(
                    array_map(fn (array $job): array => ['text' => $job['text'], 'html' => $job['html']], $jobs),
                    $masterCode,
                    $target->locale,
                );

                $headerKeys = [];

                foreach ($jobs as $index => $job) {
                    if ($job['kind'] === 'header') {
                        $target->{$job['key']} = $translated[$index];
                        $headerKeys[] = $job['key'];

                        continue;
                    }

                    $translation = $job['translation'];
                    $value = $translated[$index];

                    if ($job['key'] === 'heading') {
                        $translation->heading = $value;
                    } elseif ($job['key'] === 'body') {
                        $translation->body = $plan->sanitize($value);
                    } else {
                        $translation->entries = $plan->writeEntryValues(
                            $translation->entries ?? [],
                            [$job['key'] => $value],
                        );
                    }

                    $translation->sync = $plan->markTranslated(
                        $job['masterFields'],
                        [$job['key']],
                        $translation->sync ?? [],
                        $force,
                    );
                }

                if ($headerKeys !== []) {
                    $target->sync = $plan->markTranslated([
                        'full_name' => (string) $masterLocale->full_name,
                        'headline' => (string) $masterLocale->headline,
                    ], $headerKeys, $target->sync ?? [], $force);
                }
            }

            $target->save();

            foreach ($resume->sections as $section) {
                $section->translations->firstWhere('locale', $target->locale)?->save();
            }
        }

        return Result::success();
    }
}
