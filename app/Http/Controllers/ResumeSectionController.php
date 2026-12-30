<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\LocaleCodeEnum;
use App\Enums\ResumeSectionTypeEnum;
use App\Http\Requests\SaveSectionRequest;
use App\Http\Responses\JsonWrapper;
use App\Models\Resume;
use App\Models\ResumeSection;
use App\Services\ResumeDocumentService;
use App\UseCases\Resumes\AddResumeSectionUseCase;
use App\UseCases\Resumes\DeleteResumeSectionUseCase;
use App\UseCases\Resumes\ReorderResumeSectionsUseCase;
use App\UseCases\Resumes\SaveResumeSectionUseCase;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class ResumeSectionController extends Controller
{
    public function store(Request $request, Resume $resume): JsonResponse
    {
        Gate::authorize('update', $resume);
        $data = $request->validate([
            'type' => ['required', 'string', Rule::in(ResumeSectionTypeEnum::toArray())],
            'locale' => ['sometimes', 'nullable', 'string', Rule::in(LocaleCodeEnum::toArray())],
        ]);
        AddResumeSectionUseCase::run($resume, $data['type']);

        return JsonWrapper::ok()->withData([
            'resume' => app(ResumeDocumentService::class)->build($resume->refresh(), $data['locale'] ?? null),
            'promptSync' => false,
        ])->respond();
    }

    public function update(SaveSectionRequest $request, Resume $resume, ResumeSection $section): JsonResponse
    {
        $prompt = SaveResumeSectionUseCase::run($resume, $section, $request->validated())->getData();
        $locale = $request->string('locale')->toString() ?: null;

        return JsonWrapper::ok()->withData([
            'resume' => app(ResumeDocumentService::class)->build($resume->refresh(), $locale),
            'promptSync' => $prompt,
        ])->respond();
    }

    public function destroy(Request $request, Resume $resume, ResumeSection $section): JsonResponse
    {
        Gate::authorize('update', $resume);
        DeleteResumeSectionUseCase::run($resume, $section);

        return JsonWrapper::ok()->withData([
            'resume' => app(ResumeDocumentService::class)->build(
                $resume->refresh(),
                $request->string('locale')->toString() ?: null,
            ),
            'promptSync' => false,
        ])->respond();
    }

    public function reorder(Request $request, Resume $resume): JsonResponse
    {
        Gate::authorize('update', $resume);
        $data = $request->validate([
            'ids' => ['required', 'array'],
            'ids.*' => ['string', 'ulid'],
            'locale' => ['sometimes', 'nullable', 'string', Rule::in(LocaleCodeEnum::toArray())],
        ]);
        /** @var list<string> $ids */
        $ids = array_values(array_map('strval', $data['ids']));
        ReorderResumeSectionsUseCase::run($resume, $ids);

        return JsonWrapper::ok()->withData([
            'resume' => app(ResumeDocumentService::class)->build($resume->refresh(), $data['locale'] ?? null),
            'promptSync' => false,
        ])->respond();
    }
}
