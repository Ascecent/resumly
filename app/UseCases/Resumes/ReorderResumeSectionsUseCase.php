<?php

declare(strict_types=1);

namespace App\UseCases\Resumes;

use App\Entities\Result;
use App\Models\Resume;
use Illuminate\Support\Facades\DB;

final class ReorderResumeSectionsUseCase
{
    /**
     * @param  list<string>  $ids
     * @return Result<null>
     */
    public static function run(Resume $resume, array $ids): Result
    {
        DB::transaction(function () use ($resume, $ids): void {
            foreach ($ids as $position => $id) {
                $resume->sections()->whereKey($id)->update(['position' => $position]);
            }
        });

        return Result::success();
    }
}
