<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Support\Str;

final class ResumeTranslationPlan
{
    /**
     * @var list<string>
     */
    public const WORDING_KEYS = ['title', 'subtitle', 'organization', 'location', 'description'];

    public function hash(string $text): string
    {
        return hash('sha256', $text);
    }

    public function isHtml(string $key): bool
    {
        return $key === 'body' || str_ends_with($key, '.description');
    }

    public function sanitize(string $html): string
    {
        $clean = strip_tags($html, '<p><br><strong><em><b><i><ul><ol><li><a>');
        $clean = (string) preg_replace('/\s(on\w+|style)\s*=\s*("|\').*?\2/i', '', $clean);

        return (string) preg_replace('/href\s*=\s*("|\')\s*javascript:[^"\']*\1/i', 'href="#"', $clean);
    }

    /**
     * @param  array{heading?: string|null, body?: string|null, entries?: list<array<string, mixed>>|null}  $translation
     * @return array<string, string>
     */
    public function fieldsFrom(array $translation): array
    {
        $fields = [
            'heading' => (string) ($translation['heading'] ?? ''),
            'body' => (string) ($translation['body'] ?? ''),
        ];

        foreach ($translation['entries'] ?? [] as $entry) {
            $id = (string) ($entry['id'] ?? '');

            foreach (self::WORDING_KEYS as $key) {
                $fields['entries.'.$id.'.'.$key] = (string) ($entry[$key] ?? '');
            }
        }

        return $fields;
    }

    /**
     * @param  list<array<string, mixed>>  $shared
     * @param  list<array<string, mixed>>  $wording
     * @return list<array{id: string, title: string, subtitle: string, organization: string, location: string, description: string}>
     */
    public function alignEntries(array $shared, array $wording): array
    {
        $byId = [];

        foreach ($wording as $entry) {
            $byId[(string) ($entry['id'] ?? '')] = $entry;
        }

        $rows = [];

        foreach ($shared as $entry) {
            $id = (string) ($entry['id'] ?? '');
            $source = $byId[$id] ?? [];
            $rows[] = [
                'id' => $id,
                'title' => (string) ($source['title'] ?? ''),
                'subtitle' => (string) ($source['subtitle'] ?? ''),
                'organization' => (string) ($source['organization'] ?? ''),
                'location' => (string) ($source['location'] ?? ''),
                'description' => $this->sanitize((string) ($source['description'] ?? '')),
            ];
        }

        return $rows;
    }

    /**
     * @param  array<string, string>  $masterFields
     * @param  array<string, array{sourceHash?: string, locked?: bool}>  $sync
     * @return list<string>
     */
    public function staleUnlocked(array $masterFields, array $sync, bool $force = false): array
    {
        $stale = [];

        foreach ($masterFields as $key => $text) {
            $state = $sync[$key] ?? [];
            $locked = (bool) ($state['locked'] ?? false);

            if (! $force && $locked) {
                continue;
            }

            if ($force || ($state['sourceHash'] ?? '') !== $this->hash($text)) {
                $stale[] = $key;
            }
        }

        return $stale;
    }

    /**
     * @param  array<string, string>  $previous
     * @param  array<string, string>  $next
     * @param  array<string, array{sourceHash?: string, locked?: bool}>  $sync
     * @return array<string, array{sourceHash: string, locked: bool}>
     */
    public function lockEdits(array $previous, array $next, array $sync): array
    {
        $result = [];

        foreach ($sync as $key => $entry) {
            $result[$key] = [
                'sourceHash' => (string) ($entry['sourceHash'] ?? ''),
                'locked' => (bool) ($entry['locked'] ?? false),
            ];
        }

        foreach ($next as $key => $text) {
            $current = $result[$key] ?? ['sourceHash' => '', 'locked' => false];
            $locked = $current['locked'];

            if ($text !== ($previous[$key] ?? '')) {
                $locked = true;
            }

            $result[$key] = [
                'sourceHash' => $current['sourceHash'],
                'locked' => $locked,
            ];
        }

        return $result;
    }

    /**
     * @param  array<string, string>  $masterFields
     * @param  list<string>  $keys
     * @param  array<string, array{sourceHash?: string, locked?: bool}>  $sync
     * @return array<string, array{sourceHash: string, locked: bool}>
     */
    public function markTranslated(array $masterFields, array $keys, array $sync, bool $unlock): array
    {
        $result = [];

        foreach ($sync as $key => $entry) {
            $result[$key] = [
                'sourceHash' => (string) ($entry['sourceHash'] ?? ''),
                'locked' => (bool) ($entry['locked'] ?? false),
            ];
        }

        foreach ($keys as $key) {
            $result[$key] = [
                'sourceHash' => $this->hash($masterFields[$key] ?? ''),
                'locked' => $unlock ? false : ($result[$key]['locked'] ?? false),
            ];
        }

        return $result;
    }

    /**
     * @param  list<array<string, mixed>>  $entries
     * @param  array<string, string>  $values
     * @return list<array{id: string, title: string, subtitle: string, organization: string, location: string, description: string}>
     */
    public function writeEntryValues(array $entries, array $values, string $prefix = 'entries.'): array
    {
        $rows = [];

        foreach ($entries as $entry) {
            $id = (string) ($entry['id'] ?? '');
            $row = [
                'id' => $id,
                'title' => (string) ($entry['title'] ?? ''),
                'subtitle' => (string) ($entry['subtitle'] ?? ''),
                'organization' => (string) ($entry['organization'] ?? ''),
                'location' => (string) ($entry['location'] ?? ''),
                'description' => (string) ($entry['description'] ?? ''),
            ];

            foreach (self::WORDING_KEYS as $key) {
                $field = $prefix.$id.'.'.$key;

                if (array_key_exists($field, $values)) {
                    $row[$key] = $this->isHtml($field)
                        ? $this->sanitize($values[$field])
                        : $values[$field];
                }
            }

            $rows[] = $row;
        }

        return $rows;
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function normalizeSharedEntries(mixed $entries): array
    {
        if (! is_array($entries)) {
            return [];
        }

        $rows = [];

        foreach (array_values($entries) as $index => $entry) {
            if (! is_array($entry)) {
                continue;
            }

            $rows[] = [
                'id' => (string) ($entry['id'] ?? Str::uuid()),
                'position' => $index,
                'start_date' => $this->nullableTrimmed($entry['startDate'] ?? $entry['start_date'] ?? null),
                'end_date' => $this->nullableTrimmed($entry['endDate'] ?? $entry['end_date'] ?? null),
                'is_current' => (bool) ($entry['isCurrent'] ?? $entry['is_current'] ?? false),
                'url' => $this->nullableTrimmed($entry['url'] ?? null),
                'level' => $this->nullableTrimmed($entry['level'] ?? null),
                'visible' => (bool) ($entry['visible'] ?? true),
            ];
        }

        return $rows;
    }

    private function nullableTrimmed(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $trimmed = trim($value);

        return $trimmed === '' ? null : $trimmed;
    }
}
