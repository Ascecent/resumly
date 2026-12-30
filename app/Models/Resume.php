<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\ResumeTemplateKeyEnum;
use Database\Factories\ResumeFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $user_id
 * @property string $title
 * @property ResumeTemplateKeyEnum $template_key
 * @property array<string, mixed> $theme
 * @property string $master_locale
 * @property bool $auto_sync_translations
 * @property list<array{type: string, value: string, url: string|null}>|null $personal_details
 * @property string|null $photo_path
 * @property Carbon $created_at
 * @property Carbon $updated_at
 */
#[Fillable([
    'user_id',
    'title',
    'template_key',
    'theme',
    'master_locale',
    'auto_sync_translations',
    'personal_details',
    'photo_path',
])]
class Resume extends Model
{
    /** @use HasFactory<ResumeFactory> */
    use HasFactory, HasUlids;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'template_key' => ResumeTemplateKeyEnum::class,
            'theme' => 'array',
            'auto_sync_translations' => 'boolean',
            'personal_details' => 'array',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return HasMany<ResumeLocale, $this>
     */
    public function locales(): HasMany
    {
        return $this->hasMany(ResumeLocale::class);
    }

    /**
     * @return HasMany<ResumeSection, $this>
     */
    public function sections(): HasMany
    {
        return $this->hasMany(ResumeSection::class)->orderBy('position');
    }
}
