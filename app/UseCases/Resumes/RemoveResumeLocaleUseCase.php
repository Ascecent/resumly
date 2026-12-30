<?php

declare(strict_types=1);

namespace App\UseCases\Resumes;

use App\Entities\Result;
use App\Models\Resume;
use App\Models\ResumeSectionTranslation;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class RemoveResumeLocaleUseCase
{
    /**
     * @return Result<null>
     */
    public static function run(Resume $resume, string $locale): Result
    {
        if ($locale === $resume->master_locale) {
            throw ValidationException::withMessages([
                'locale' => 'The master language cannot be removed.',
            ]);
        }

        DB::transaction(function () use ($resume, $locale): void {
            $sectionIds = $resume->sections()->pluck('id');
            ResumeSectionTranslation::query()
                ->whereIn('resume_section_id', $sectionIds)
                ->where('locale', $locale)
                ->delete();
            $resume->locales()->where('locale', $locale)->delete();
        });

        return Result::success();
    }
}
