<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\ResumeSectionTypeEnum;
use Database\Factories\ResumeSectionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $resume_id
 * @property ResumeSectionTypeEnum $type
 * @property int $position
 * @property bool $visible
 * @property array<string, mixed>|null $style
 * @property list<array<string, mixed>>|null $entries
 * @property Carbon $created_at
 * @property Carbon $updated_at
 */
#[Fillable(['resume_id', 'type', 'position', 'visible', 'style', 'entries'])]
class ResumeSection extends Model
{
    /** @use HasFactory<ResumeSectionFactory> */
    use HasFactory, HasUlids;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => ResumeSectionTypeEnum::class,
            'visible' => 'boolean',
            'style' => 'array',
            'entries' => 'array',
        ];
    }

    /**
     * @return BelongsTo<Resume, $this>
     */
    public function resume(): BelongsTo
    {
        return $this->belongsTo(Resume::class);
    }

    /**
     * @return HasMany<ResumeSectionTranslation, $this>
     */
    public function translations(): HasMany
    {
        return $this->hasMany(ResumeSectionTranslation::class);
    }
}
