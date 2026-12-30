<?php

declare(strict_types=1);

use App\Services\AzureTranslator;
use Illuminate\Support\Facades\Http;

it('translates plain and html text in separate requests', function () {
    config([
        'services.azure_translator.key' => 'test-key',
        'services.azure_translator.region' => 'eastus',
        'services.azure_translator.endpoint' => 'https://api.cognitive.microsofttranslator.com',
    ]);

    Http::preventStrayRequests();
    Http::fake(function ($request) {
        $html = str_contains($request->url(), 'textType=html');
        $body = $request->data();

        return Http::response(array_map(
            fn (array $item): array => [
                'translations' => [[
                    'text' => ($html ? 'html:' : 'plain:').$item['text'],
                    'to' => 'en',
                ]],
            ],
            $body,
        ));
    });

    $translated = app(AzureTranslator::class)->translate([
        ['text' => 'Hola', 'html' => false],
        ['text' => '<p>Hola</p>', 'html' => true],
    ], 'es', 'en');

    expect($translated)->toBe(['plain:Hola', 'html:<p>Hola</p>']);

    Http::assertSentCount(2);
});

it('does not call the api for empty text', function () {
    config([
        'services.azure_translator.key' => 'test-key',
        'services.azure_translator.region' => 'eastus',
        'services.azure_translator.endpoint' => 'https://api.cognitive.microsofttranslator.com',
    ]);

    Http::preventStrayRequests();
    Http::fake([
        'api.cognitive.microsofttranslator.com/*' => Http::response([]),
    ]);

    $translated = app(AzureTranslator::class)->translate([
        ['text' => '', 'html' => false],
    ], 'es', 'en');

    expect($translated)->toBe(['']);

    Http::assertNothingSent();
});
