<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\ResumeLocaleFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $resume_id
 * @property string $locale
 * @property string|null $full_name
 * @property string|null $headline
 * @property array<string, array{sourceHash: string, locked: bool}>|null $sync
 * @property Carbon $created_at
 * @property Carbon $updated_at
 */
#[Fillable(['resume_id', 'locale', 'full_name', 'headline', 'sync'])]
class ResumeLocale extends Model
{
    /** @use HasFactory<ResumeLocaleFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'sync' => 'array',
        ];
    }

    /**
     * @return BelongsTo<Resume, $this>
     */
    public function resume(): BelongsTo
    {
        return $this->belongsTo(Resume::class);
    }
}
