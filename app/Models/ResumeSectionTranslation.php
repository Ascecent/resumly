<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\ResumeSectionTranslationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $resume_section_id
 * @property string $locale
 * @property string|null $heading
 * @property string|null $body
 * @property list<array<string, mixed>>|null $entries
 * @property array<string, array{sourceHash: string, locked: bool}>|null $sync
 * @property Carbon $created_at
 * @property Carbon $updated_at
 */
#[Fillable(['resume_section_id', 'locale', 'heading', 'body', 'entries', 'sync'])]
class ResumeSectionTranslation extends Model
{
    /** @use HasFactory<ResumeSectionTranslationFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'entries' => 'array',
            'sync' => 'array',
        ];
    }

    /**
     * @return BelongsTo<ResumeSection, $this>
     */
    public function section(): BelongsTo
    {
        return $this->belongsTo(ResumeSection::class, 'resume_section_id');
    }
}
