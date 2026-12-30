<?php

declare(strict_types=1);

namespace App\UseCases\Resumes;

use App\Entities\Result;
use App\Models\Resume;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

final class UploadResumePhotoUseCase
{
    /**
     * @return Result<null>
     */
    public static function run(Resume $resume, UploadedFile $photo): Result
    {
        $stored = $photo->store('resume-photos', 'public');

        if ($stored === false) {
            throw new RuntimeException('Unable to store resume photo.');
        }

        if ($resume->photo_path) {
            Storage::disk('public')->delete($resume->photo_path);
        }

        $resume->photo_path = $stored;
        $resume->save();

        return Result::success();
    }
}
