<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\SyncTranslationsRequest;
use App\Http\Responses\JsonWrapper;
use App\Models\Resume;
use App\Services\ResumeDocumentService;
use App\UseCases\Resumes\SyncResumeTranslationsUseCase;
use Illuminate\Http\JsonResponse;

class ResumeTranslationController extends Controller
{
    public function store(SyncTranslationsRequest $request, Resume $resume): JsonResponse
    {
        $rawLocales = $request->validated('locales');
        /** @var list<string>|null $onlyLocales */
        $onlyLocales = is_array($rawLocales)
            ? array_values(array_map('strval', $rawLocales))
            : null;

        SyncResumeTranslationsUseCase::run(
            $resume,
            $onlyLocales,
            $request->string('sectionId')->toString() ?: null,
            $request->string('field')->toString() ?: null,
            $request->boolean('force'),
        );

        $active = $request->string('activeLocale')->toString() ?: null;

        return JsonWrapper::ok()->withData([
            'resume' => app(ResumeDocumentService::class)->build($resume->refresh(), $active),
            'promptSync' => false,
        ])->respond();
    }
}
