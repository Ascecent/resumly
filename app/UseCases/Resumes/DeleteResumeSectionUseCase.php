<?php

declare(strict_types=1);

namespace App\UseCases\Resumes;

use App\Entities\Result;
use App\Models\Resume;
use App\Models\ResumeSection;
use App\Models\ResumeSectionTranslation;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class DeleteResumeSectionUseCase
{
    /**
     * @return Result<null>
     */
    public static function run(Resume $resume, ResumeSection $section): Result
    {
        if ($section->resume_id !== $resume->id) {
            throw ValidationException::withMessages([
                'section' => 'That section is not part of this resume.',
            ]);
        }

        DB::transaction(function () use ($section): void {
            ResumeSectionTranslation::query()->where('resume_section_id', $section->id)->delete();
            $section->delete();
        });

        return Result::success();
    }
}
