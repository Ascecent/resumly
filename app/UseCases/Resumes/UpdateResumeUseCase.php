<?php

declare(strict_types=1);

namespace App\UseCases\Resumes;

use App\Entities\Result;
use App\Enums\ResumeTemplateKeyEnum;
use App\Models\Resume;
use App\Services\ResumeDocumentService;
use App\Services\ResumeTranslationPlan;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class UpdateResumeUseCase
{
    /**
     * @param  array<string, mixed>  $input
     * @return Result<bool>
     */
    public static function run(Resume $resume, array $input): Result
    {
        $locale = isset($input['locale']) ? (string) $input['locale'] : $resume->master_locale;
        $isMaster = $locale === $resume->master_locale;
        $plan = app(ResumeTranslationPlan::class);

        DB::transaction(function () use ($resume, $input, $locale, $isMaster, $plan): void {
            if (isset($input['title']) && is_string($input['title']) && $input['title'] !== '') {
                $resume->title = $input['title'];
            }

            if (isset($input['templateKey']) && is_string($input['templateKey'])) {
                $template = ResumeTemplateKeyEnum::tryFrom($input['templateKey']);

                if ($template === null) {
                    throw ValidationException::withMessages([
                        'templateKey' => 'Choose a template.',
                    ]);
                }

                $resume->template_key = $template;
                $resume->theme = $template->theme();
            }

            if (isset($input['theme']) && is_array($input['theme'])) {
                $resume->theme = array_merge($resume->theme, $input['theme']);
            }

            if (array_key_exists('autoSyncTranslations', $input)) {
                $resume->auto_sync_translations = (bool) $input['autoSyncTranslations'];
            }

            if (array_key_exists('personalDetails', $input) && is_array($input['personalDetails'])) {
                $resume->personal_details = array_values(array_map(
                    static fn (array $item): array => [
                        'type' => (string) ($item['type'] ?? ''),
                        'value' => is_string($item['value'] ?? null) ? trim($item['value']) : '',
                        'url' => is_string($item['url'] ?? null) && trim($item['url']) !== ''
                            ? trim($item['url'])
                            : null,
                    ],
                    $input['personalDetails'],
                ));
            }

            $resume->save();

            $row = $resume->locales()->where('locale', $locale)->first();

            if ($row === null) {
                throw ValidationException::withMessages([
                    'locale' => 'That language is not on this resume.',
                ]);
            }

            $previous = [
                'full_name' => (string) $row->full_name,
                'headline' => (string) $row->headline,
            ];

            if (array_key_exists('fullName', $input)) {
                $row->full_name = is_string($input['fullName']) ? $input['fullName'] : '';
            }

            if (array_key_exists('headline', $input)) {
                $row->headline = is_string($input['headline']) ? $input['headline'] : '';
            }

            if (! $isMaster) {
                $row->sync = $plan->lockEdits($previous, [
                    'full_name' => (string) $row->full_name,
                    'headline' => (string) $row->headline,
                ], $row->sync ?? []);
            }

            $row->save();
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
