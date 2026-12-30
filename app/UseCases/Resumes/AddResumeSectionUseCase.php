<?php

declare(strict_types=1);

namespace App\UseCases\Resumes;

use App\Entities\Result;
use App\Enums\ResumeSectionTypeEnum;
use App\Models\Resume;
use App\Models\ResumeSection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class AddResumeSectionUseCase
{
    /**
     * @return Result<ResumeSection>
     */
    public static function run(Resume $resume, string $type): Result
    {
        $sectionType = ResumeSectionTypeEnum::tryFrom($type);

        if ($sectionType === null) {
            throw ValidationException::withMessages([
                'type' => 'Choose a section type.',
            ]);
        }

        $section = DB::transaction(function () use ($resume, $sectionType): ResumeSection {
            $resume->load('locales');
            $position = (int) $resume->sections()->max('position') + 1;
            $section = $resume->sections()->create([
                'type' => $sectionType,
                'position' => $position,
                'visible' => true,
                'style' => ['headingAlign' => 'left', 'columns' => $sectionType === ResumeSectionTypeEnum::SKILLS ? 2 : 1],
                'entries' => [],
            ]);

            foreach ($resume->locales as $locale) {
                $section->translations()->create([
                    'locale' => $locale->locale,
                    'heading' => $sectionType->defaultHeading($locale->locale),
                    'body' => '',
                    'entries' => [],
                    'sync' => $locale->locale === $resume->master_locale
                        ? []
                        : [
                            'heading' => [
                                'sourceHash' => hash('sha256', $sectionType->defaultHeading($resume->master_locale)),
                                'locked' => false,
                            ],
                        ],
                ]);
            }

            return $section;
        });

        return Result::success($section);
    }
}
