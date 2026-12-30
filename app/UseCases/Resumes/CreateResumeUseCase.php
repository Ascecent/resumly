<?php

declare(strict_types=1);

namespace App\UseCases\Resumes;

use App\Entities\Result;
use App\Enums\LocaleCodeEnum;
use App\Enums\ResumeSectionTypeEnum;
use App\Enums\ResumeTemplateKeyEnum;
use App\Models\Resume;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class CreateResumeUseCase
{
    /**
     * @return Result<Resume>
     */
    public static function run(User $user, ?string $title = null): Result
    {
        $locale = LocaleCodeEnum::tryFrom(app()->getLocale()) ?? LocaleCodeEnum::ENGLISH;
        $template = ResumeTemplateKeyEnum::CLASSIC;

        $resume = DB::transaction(function () use ($user, $title, $locale, $template): Resume {
            $resume = Resume::query()->create([
                'user_id' => $user->id,
                'title' => $title !== null && $title !== '' ? $title : 'Untitled resume',
                'template_key' => $template,
                'theme' => $template->theme(),
                'master_locale' => $locale->value,
                'auto_sync_translations' => false,
                'personal_details' => [
                    ['type' => 'email', 'value' => $user->email, 'url' => null],
                    ['type' => 'phone', 'value' => '', 'url' => null],
                    ['type' => 'location', 'value' => '', 'url' => null],
                ],
            ]);

            $resume->locales()->create([
                'locale' => $locale->value,
                'full_name' => $user->name,
                'headline' => '',
                'sync' => [],
            ]);

            $section = $resume->sections()->create([
                'type' => ResumeSectionTypeEnum::PROFILE,
                'position' => 0,
                'visible' => true,
                'style' => ['headingAlign' => 'left', 'columns' => 1],
                'entries' => [],
            ]);

            $section->translations()->create([
                'locale' => $locale->value,
                'heading' => ResumeSectionTypeEnum::PROFILE->defaultHeading($locale->value),
                'body' => '',
                'entries' => [],
                'sync' => [],
            ]);

            return $resume;
        });

        return Result::success($resume);
    }
}
