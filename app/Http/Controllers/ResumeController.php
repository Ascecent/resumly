<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\LocaleCodeEnum;
use App\Http\Requests\UpdateResumeRequest;
use App\Http\Responses\JsonWrapper;
use App\Models\Resume;
use App\Services\ResumeDocumentService;
use App\Services\ResumePdfService;
use App\UseCases\Resumes\CreateResumeUseCase;
use App\UseCases\Resumes\DeleteResumeUseCase;
use App\UseCases\Resumes\UpdateResumeUseCase;
use App\UseCases\Resumes\UploadResumePhotoUseCase;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ResumeController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Resume::class);
        $documents = app(ResumeDocumentService::class);

        $resumes = $request->user()
            ->resumes()
            ->with(['locales', 'sections.translations'])
            ->latest('updated_at')
            ->get()
            ->map(fn (Resume $resume): array => [
                'id' => $resume->id,
                'title' => $resume->title,
                'templateKey' => $resume->template_key->value,
                'pageSize' => (string) ($resume->theme['pageSize'] ?? 'a4'),
                'updatedAt' => $resume->updated_at->toIso8601String(),
                'preview' => $documents->build($resume),
            ])
            ->values();

        return Inertia::render('resumes/index', [
            'resumes' => $resumes,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('create', Resume::class);
        $title = $request->string('title')->toString();
        $resume = CreateResumeUseCase::run($request->user(), $title !== '' ? $title : null)->getData();

        return to_route('resumes.show', $resume);
    }

    public function show(Request $request, Resume $resume): Response
    {
        Gate::authorize('view', $resume);

        return Inertia::render('resumes/show', [
            'resume' => app(ResumeDocumentService::class)->build(
                $resume,
                $request->string('locale')->toString() ?: null,
            ),
        ]);
    }

    public function pdf(Request $request, Resume $resume): HttpResponse
    {
        Gate::authorize('view', $resume);
        $validated = $request->validate([
            'locale' => ['sometimes', 'nullable', 'string', Rule::in(LocaleCodeEnum::toArray())],
        ]);
        $locale = isset($validated['locale']) && is_string($validated['locale']) ? $validated['locale'] : null;
        $pdf = app(ResumePdfService::class)->render($resume, $locale);

        return response($pdf['bytes'], 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="'.$pdf['filename'].'"',
            'Cache-Control' => 'no-store',
        ]);
    }

    public function update(UpdateResumeRequest $request, Resume $resume): JsonResponse
    {
        $prompt = UpdateResumeUseCase::run($resume, $request->validated())->getData();
        $locale = $request->string('locale')->toString() ?: null;

        return JsonWrapper::ok()->withData([
            'resume' => app(ResumeDocumentService::class)->build($resume->refresh(), $locale),
            'promptSync' => $prompt,
        ])->respond();
    }

    public function uploadPhoto(Request $request, Resume $resume): JsonResponse
    {
        Gate::authorize('update', $resume);
        $validated = $request->validate([
            'photo' => ['required', 'image', 'max:2048'],
            'locale' => ['sometimes', 'nullable', 'string', Rule::in(LocaleCodeEnum::toArray())],
        ]);
        $photo = $request->file('photo');

        if ($photo !== null && ! is_array($photo)) {
            UploadResumePhotoUseCase::run($resume, $photo);
        }

        $locale = isset($validated['locale']) && is_string($validated['locale']) ? $validated['locale'] : null;

        return JsonWrapper::ok()->withData([
            'resume' => app(ResumeDocumentService::class)->build($resume->refresh(), $locale),
            'promptSync' => false,
        ])->respond();
    }

    public function destroy(Resume $resume): RedirectResponse
    {
        Gate::authorize('delete', $resume);
        DeleteResumeUseCase::run($resume);

        return to_route('resumes.index');
    }
}
