<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Enums\LocaleCodeEnum;
use App\Models\Resume;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SyncTranslationsRequest extends FormRequest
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
            'locales' => ['sometimes', 'array'],
            'locales.*' => ['string', Rule::in(LocaleCodeEnum::toArray())],
            'sectionId' => ['sometimes', 'nullable', 'string', 'ulid'],
            'field' => ['sometimes', 'nullable', 'string'],
            'force' => ['sometimes', 'boolean'],
            'activeLocale' => ['sometimes', 'nullable', 'string', Rule::in(LocaleCodeEnum::toArray())],
        ];
    }
}
