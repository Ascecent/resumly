<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Enums\LocaleCodeEnum;
use App\Models\Resume;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveSectionRequest extends FormRequest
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
            'locale' => ['required', 'string', Rule::in(LocaleCodeEnum::toArray())],
            'visible' => ['sometimes', 'boolean'],
            'style' => ['sometimes', 'array'],
            'entries' => ['sometimes', 'array'],
            'heading' => ['sometimes', 'nullable', 'string', 'max:255'],
            'body' => ['sometimes', 'nullable', 'string'],
            'translationEntries' => ['sometimes', 'array'],
        ];
    }
}
