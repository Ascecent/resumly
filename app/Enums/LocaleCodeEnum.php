<?php

declare(strict_types=1);

namespace App\Enums;

use App\Enums\Concerns\EnumToArray;

enum LocaleCodeEnum: string
{
    use EnumToArray;

    case ENGLISH = 'en';
    case SPANISH = 'es';
    case FRENCH = 'fr';
    case GERMAN = 'de';
    case PORTUGUESE = 'pt';
    case ITALIAN = 'it';

    public function getLabel(): string
    {
        return match ($this) {
            self::ENGLISH => 'English',
            self::SPANISH => 'Español',
            self::FRENCH => 'Français',
            self::GERMAN => 'Deutsch',
            self::PORTUGUESE => 'Português',
            self::ITALIAN => 'Italiano',
        };
    }

    public function presentLabel(): string
    {
        return match ($this) {
            self::ENGLISH => 'Present',
            self::SPANISH => 'Actualidad',
            self::FRENCH => 'Présent',
            self::GERMAN => 'Heute',
            self::PORTUGUESE => 'Atual',
            self::ITALIAN => 'Presente',
        };
    }
}
