<?php

declare(strict_types=1);

namespace App\UseCases\Resumes;

use App\Entities\Result;
use App\Models\Resume;
use App\Models\ResumeSectionTranslation;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

final class DeleteResumeUseCase
{
    /**
     * @return Result<null>
     */
    public static function run(Resume $resume): Result
    {
        DB::transaction(function () use ($resume): void {
            $sectionIds = $resume->sections()->pluck('id');
            ResumeSectionTranslation::query()->whereIn('resume_section_id', $sectionIds)->delete();
            $resume->sections()->delete();
            $resume->locales()->delete();

            if ($resume->photo_path) {
                Storage::disk('public')->delete($resume->photo_path);
            }

            $resume->delete();
        });

        return Result::success();
    }
}
