<?php

declare(strict_types=1);

namespace App\Enums;

use App\Enums\Concerns\EnumToArray;

enum ResumeTemplateKeyEnum: string
{
    use EnumToArray;

    case CLASSIC = 'classic';
    case MODERN = 'modern';
    case COMPACT = 'compact';
    case SIDEBAR = 'sidebar';

    /**
     * @return array{font: string, accent: string, pageSize: string, margin: string, spacing: string, headingStyle: string, dateFormat: string, columns: string, serif: bool}
     */
    public function theme(): array
    {
        return match ($this) {
            self::CLASSIC => [
                'font' => 'Source Serif 4',
                'accent' => '#1f2937',
                'pageSize' => 'a4',
                'margin' => 'normal',
                'spacing' => 'normal',
                'headingStyle' => 'uppercase-rule',
                'dateFormat' => 'MMM YYYY',
                'columns' => 'single',
                'serif' => true,
            ],
            self::MODERN => [
                'font' => 'Instrument Sans',
                'accent' => '#0f766e',
                'pageSize' => 'a4',
                'margin' => 'normal',
                'spacing' => 'normal',
                'headingStyle' => 'uppercase-rule',
                'dateFormat' => 'MMM YYYY',
                'columns' => 'single',
                'serif' => false,
            ],
            self::COMPACT => [
                'font' => 'Instrument Sans',
                'accent' => '#0f172a',
                'pageSize' => 'a4',
                'margin' => 'compact',
                'spacing' => 'compact',
                'headingStyle' => 'uppercase-rule',
                'dateFormat' => 'MMM YYYY',
                'columns' => 'single',
                'serif' => false,
            ],
            self::SIDEBAR => [
                'font' => 'Instrument Sans',
                'accent' => '#0369a1',
                'pageSize' => 'a4',
                'margin' => 'normal',
                'spacing' => 'normal',
                'headingStyle' => 'uppercase-rule',
                'dateFormat' => 'MMM YYYY',
                'columns' => 'sidebar',
                'serif' => false,
            ],
        };
    }

    public function getLabel(): string
    {
        return match ($this) {
            self::CLASSIC => 'Classic',
            self::MODERN => 'Modern',
            self::COMPACT => 'Compact',
            self::SIDEBAR => 'Sidebar',
        };
    }

    /**
     * @return list<array{key: string, label: string, theme: array<string, mixed>, note: string|null}>
     */
    public static function presets(): array
    {
        return array_map(
            fn (self $template): array => [
                'key' => $template->value,
                'label' => $template->getLabel(),
                'theme' => $template->theme(),
                'note' => $template === self::SIDEBAR
                    ? 'Older ATS read a single column more reliably.'
                    : null,
            ],
            self::cases(),
        );
    }
}
