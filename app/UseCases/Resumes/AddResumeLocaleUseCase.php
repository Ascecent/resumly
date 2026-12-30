<?php

declare(strict_types=1);

namespace App\UseCases\Resumes;

use App\Entities\Result;
use App\Enums\LocaleCodeEnum;
use App\Models\Resume;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class AddResumeLocaleUseCase
{
    /**
     * @return Result<null>
     */
    public static function run(Resume $resume, string $locale): Result
    {
        $code = LocaleCodeEnum::tryFrom($locale);

        if ($code === null) {
            throw ValidationException::withMessages([
                'locale' => 'Choose a language.',
            ]);
        }

        if ($resume->locales()->where('locale', $code->value)->exists()) {
            throw ValidationException::withMessages([
                'locale' => 'That language is already on this resume.',
            ]);
        }

        DB::transaction(function () use ($resume, $code): void {
            $resume->load('sections');
            $resume->locales()->create([
                'locale' => $code->value,
                'full_name' => '',
                'headline' => '',
                'sync' => [],
            ]);

            foreach ($resume->sections as $section) {
                $section->translations()->create([
                    'locale' => $code->value,
                    'heading' => '',
                    'body' => '',
                    'entries' => [],
                    'sync' => [],
                ]);
            }

            $resume->refresh();
            SyncResumeTranslationsUseCase::run($resume, [$code->value], null, null, true);
        });

        return Result::success();
    }
}
