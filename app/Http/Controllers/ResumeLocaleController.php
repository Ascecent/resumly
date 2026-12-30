<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\StoreResumeLocaleRequest;
use App\Http\Responses\JsonWrapper;
use App\Models\Resume;
use App\Services\ResumeDocumentService;
use App\UseCases\Resumes\AddResumeLocaleUseCase;
use App\UseCases\Resumes\RemoveResumeLocaleUseCase;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class ResumeLocaleController extends Controller
{
    public function store(StoreResumeLocaleRequest $request, Resume $resume): JsonResponse
    {
        $locale = $request->string('locale')->toString();
        AddResumeLocaleUseCase::run($resume, $locale);

        return JsonWrapper::ok()->withData([
            'resume' => app(ResumeDocumentService::class)->build($resume->refresh(), $locale),
            'promptSync' => false,
        ])->respond();
    }

    public function destroy(Request $request, Resume $resume, string $locale): JsonResponse
    {
        Gate::authorize('update', $resume);
        RemoveResumeLocaleUseCase::run($resume, $locale);

        return JsonWrapper::ok()->withData([
            'resume' => app(ResumeDocumentService::class)->build($resume->refresh(), $resume->master_locale),
            'promptSync' => false,
        ])->respond();
    }
}
