<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Enums\LocaleCodeEnum;
use App\Enums\ResumeTemplateKeyEnum;
use App\Models\Resume;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateResumeRequest extends FormRequest
{
    public function authorize(): bool
    {
        $resume = $this->route('resume');

        return $resume instanceof Resume && ($this->user()?->can('update', $resume) ?? false);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'string', 'max:120'],
            'templateKey' => ['sometimes', 'string', Rule::in(ResumeTemplateKeyEnum::toArray())],
            'theme' => ['sometimes', 'array'],
            'autoSyncTranslations' => ['sometimes', 'boolean'],
            'personalDetails' => ['sometimes', 'array', 'max:25'],
            'personalDetails.*.type' => [
                'required',
                'string',
                Rule::in([
                    'email',
                    'phone',
                    'location',
                    'linkedin',
                    'github',
                    'website',
                    'nationality',
                    'date_of_birth',
                    'visa',
                    'passport',
                    'availability',
                    'driving_license',
                    'marital_status',
                    'gender',
                    'portfolio',
                    'twitter',
                    'medium',
                    'stackoverflow',
                ]),
            ],
            'personalDetails.*.value' => ['nullable', 'string', 'max:255'],
            'personalDetails.*.url' => ['nullable', 'string', 'max:500'],
            'locale' => ['sometimes', 'string', Rule::in(LocaleCodeEnum::toArray())],
            'fullName' => ['sometimes', 'nullable', 'string', 'max:255'],
            'headline' => ['sometimes', 'nullable', 'string', 'max:255'],
        ];
    }
}
