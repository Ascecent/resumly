<?php

use App\Http\Controllers\Auth\GoogleAuthController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\ResumeController;
use App\Http\Controllers\ResumeLocaleController;
use App\Http\Controllers\ResumeSectionController;
use App\Http\Controllers\ResumeTranslationController;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');

Route::middleware('guest')->group(function () {
    Route::get('/login', [GoogleAuthController::class, 'show'])->name('login');
    Route::get('/auth/google', [GoogleAuthController::class, 'redirect'])->name('auth.google.redirect');
    Route::get('/auth/google/callback', [GoogleAuthController::class, 'callback'])->name('auth.google.callback');
});

Route::middleware('auth')->group(function () {
    Route::post('/logout', [GoogleAuthController::class, 'destroy'])->name('logout');

    Route::get('/resumes', [ResumeController::class, 'index'])->name('resumes.index');
    Route::post('/resumes', [ResumeController::class, 'store'])->name('resumes.store');
    Route::get('/resumes/{resume}', [ResumeController::class, 'show'])->name('resumes.show');
    Route::get('/resumes/{resume}/pdf', [ResumeController::class, 'pdf'])->name('resumes.pdf');
    Route::patch('/resumes/{resume}', [ResumeController::class, 'update'])->name('resumes.update');
    Route::post('/resumes/{resume}/photo', [ResumeController::class, 'uploadPhoto'])->name('resumes.photo.store');
    Route::delete('/resumes/{resume}', [ResumeController::class, 'destroy'])->name('resumes.destroy');

    Route::post('/resumes/{resume}/sections', [ResumeSectionController::class, 'store'])->name('resumes.sections.store');
    Route::patch('/resumes/{resume}/sections/order', [ResumeSectionController::class, 'reorder'])->name('resumes.sections.reorder');
    Route::patch('/resumes/{resume}/sections/{section}', [ResumeSectionController::class, 'update'])->name('resumes.sections.update');
    Route::delete('/resumes/{resume}/sections/{section}', [ResumeSectionController::class, 'destroy'])->name('resumes.sections.destroy');

    Route::post('/resumes/{resume}/locales', [ResumeLocaleController::class, 'store'])->name('resumes.locales.store');
    Route::delete('/resumes/{resume}/locales/{locale}', [ResumeLocaleController::class, 'destroy'])->name('resumes.locales.destroy');

    Route::post('/resumes/{resume}/translations', [ResumeTranslationController::class, 'store'])->name('resumes.translations.store');
});
