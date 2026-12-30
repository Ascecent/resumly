<?php

declare(strict_types=1);

namespace App\UseCases\Resumes;

use App\Entities\Result;
use App\Models\Resume;
use App\Models\ResumeSection;
use App\Services\ResumeDocumentService;
use App\Services\ResumeTranslationPlan;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class SaveResumeSectionUseCase
{
    /**
     * @param  array<string, mixed>  $input
     * @return Result<bool>
     */
    public static function run(Resume $resume, ResumeSection $section, array $input): Result
    {
        if ($section->resume_id !== $resume->id) {
            throw ValidationException::withMessages([
                'section' => 'That section is not part of this resume.',
            ]);
        }

        $locale = (string) $input['locale'];
        $isMaster = $locale === $resume->master_locale;
        $plan = app(ResumeTranslationPlan::class);

        DB::transaction(function () use ($section, $input, $locale, $isMaster, $plan): void {
            $section->load('translations');
            $shared = $plan->normalizeSharedEntries($input['entries'] ?? []);
            $section->entries = $shared;
            $section->visible = (bool) ($input['visible'] ?? $section->visible);
            $section->style = is_array($input['style'] ?? null) ? $input['style'] : ($section->style ?? []);
            $section->save();

            foreach ($section->translations as $translation) {
                $aligned = $plan->alignEntries($shared, $translation->entries ?? []);

                if ($translation->locale === $locale) {
                    $rawEntries = is_array($input['translationEntries'] ?? null)
                        ? array_values(array_filter($input['translationEntries'], 'is_array'))
                        : [];
                    $submitted = $plan->alignEntries($shared, $rawEntries);
                    $previous = $plan->fieldsFrom([
                        'heading' => $translation->heading,
                        'body' => $translation->body,
                        'entries' => $aligned,
                    ]);
                    $translation->heading = (string) ($input['heading'] ?? $translation->heading ?? '');
                    $translation->body = $plan->sanitize((string) ($input['body'] ?? $translation->body ?? ''));
                    $translation->entries = $submitted;
                    $next = $plan->fieldsFrom([
                        'heading' => $translation->heading,
                        'body' => $translation->body,
                        'entries' => $submitted,
                    ]);

                    if (! $isMaster) {
                        $translation->sync = $plan->lockEdits($previous, $next, $translation->sync ?? []);
                    }
                } else {
                    $translation->entries = $aligned;
                }

                $translation->save();
            }
        });

        $resume->refresh();

        if (! $isMaster) {
            return Result::success(false);
        }

        if ($resume->auto_sync_translations) {
            SyncResumeTranslationsUseCase::run($resume);

            return Result::success(false);
        }

        return Result::success(app(ResumeDocumentService::class)->staleCount($resume) > 0);
    }
}
