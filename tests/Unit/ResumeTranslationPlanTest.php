<?php

declare(strict_types=1);

use App\Services\ResumeTranslationPlan;

$plan = new ResumeTranslationPlan;

it('marks a field stale when the source hash differs', function () use ($plan) {
    $text = 'Diseñador';
    $stale = $plan->staleUnlocked(
        ['heading' => $text],
        ['heading' => ['sourceHash' => 'old', 'locked' => false]],
    );

    expect($stale)->toBe(['heading']);
});

it('skips a locked field unless the caller forces it', function () use ($plan) {
    $fields = ['heading' => 'Diseñador'];
    $sync = ['heading' => ['sourceHash' => 'old', 'locked' => true]];

    expect($plan->staleUnlocked($fields, $sync))->toBe([])
        ->and($plan->staleUnlocked($fields, $sync, true))->toBe(['heading']);
});

it('locks a field when the edited text changes', function () use ($plan) {
    $sync = $plan->lockEdits(
        ['heading' => 'Experience'],
        ['heading' => 'Work'],
        ['heading' => ['sourceHash' => 'abc', 'locked' => false]],
    );

    expect($sync['heading']['locked'])->toBeTrue()
        ->and($sync['heading']['sourceHash'])->toBe('abc');
});

it('stores the master hash after a translation', function () use ($plan) {
    $sync = $plan->markTranslated(
        ['heading' => 'Experience'],
        ['heading'],
        [],
        true,
    );

    expect($sync['heading']['sourceHash'])->toBe($plan->hash('Experience'))
        ->and($sync['heading']['locked'])->toBeFalse();
});
