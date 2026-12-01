<?php

declare(strict_types=1);

namespace App\Enums;

use App\Enums\Concerns\EnumToArray;

enum JsonWrapperResultCodeEnum: string
{
    use EnumToArray;

    case GenericError = 'generic_error';

    case AuthorizationError = 'authorization_error';

    case ValidationError = 'validation_error';

    case HttpError = 'http_error';

    case Success = 'ok';

    public function message(): string
    {
        return match ($this) {
            self::GenericError => 'Ha ocurrido un error interno',
            self::AuthorizationError => 'No estás autorizado para realizar esta acción',
            self::ValidationError => 'Los datos proporcionados no son válidos',
            self::HttpError => 'Ha ocurrido un error de comunicación con un servicio externo',
            self::Success => 'Operación exitosa',
        };
    }
}
