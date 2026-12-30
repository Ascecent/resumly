<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use RuntimeException;

final class AzureTranslator
{
    /**
     * @param  list<array{text: string, html: bool}>  $items
     * @return list<string>
     */
    public function translate(array $items, string $from, string $to): array
    {
        $translated = array_fill(0, count($items), '');
        $groups = ['plain' => [], 'html' => []];

        foreach ($items as $index => $item) {
            if ($item['text'] === '') {
                continue;
            }

            $groups[$item['html'] ? 'html' : 'plain'][] = [
                'index' => $index,
                'text' => $item['text'],
            ];
        }

        foreach ($groups as $kind => $group) {
            if ($group === []) {
                continue;
            }

            $texts = $this->request(
                array_map(fn (array $row): array => ['text' => $row['text']], $group),
                $from,
                $to,
                $kind === 'html',
            );

            foreach ($group as $offset => $row) {
                $translated[$row['index']] = $texts[$offset];
            }
        }

        return array_values($translated);
    }

    /**
     * @param  list<array{text: string}>  $body
     * @return list<string>
     */
    private function request(array $body, string $from, string $to, bool $html): array
    {
        $key = (string) config('services.azure_translator.key');
        $region = (string) config('services.azure_translator.region');
        $endpoint = rtrim((string) config('services.azure_translator.endpoint'), '/');

        if ($key === '' || $region === '') {
            throw new RuntimeException('Azure Translator is not configured.');
        }

        $query = [
            'api-version' => '3.0',
            'from' => $from,
            'to' => $to,
        ];

        if ($html) {
            $query['textType'] = 'html';
        }

        try {
            $response = Http::withHeaders([
                'Ocp-Apim-Subscription-Key' => $key,
                'Ocp-Apim-Subscription-Region' => $region,
            ])
                ->acceptJson()
                ->asJson()
                ->connectTimeout(3)
                ->timeout(15)
                ->retry(2, 200, fn ($exception): bool => $exception instanceof ConnectionException)
                ->post($endpoint.'/translate?'.http_build_query($query), $body);
        } catch (ConnectionException $exception) {
            throw new RuntimeException('Azure Translator could not be reached.', previous: $exception);
        }

        if ($response->failed()) {
            throw new RuntimeException('Azure Translator rejected the request.');
        }

        /** @var list<array{translations?: list<array{text?: string}>}> $payload */
        $payload = $response->json();

        return array_map(
            fn (array $row): string => (string) ($row['translations'][0]['text'] ?? ''),
            $payload,
        );
    }
}
