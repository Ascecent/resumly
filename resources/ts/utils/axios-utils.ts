import { AxiosError } from 'axios';

export const mapAxiosErrorToMessage = (error: AxiosError): null | string => {
    switch (error.code) {
        case AxiosError.ECONNABORTED:
        case AxiosError.ETIMEDOUT:
            return 'La conexión con el servidor ha expirado';
        case AxiosError.ERR_BAD_REQUEST:
            return 'La petición al servidor es inválida';
        case AxiosError.ERR_BAD_RESPONSE:
            return 'La respuesta del servidor es inválida';
        case AxiosError.ERR_CANCELED:
            return null;
        case AxiosError.ERR_NETWORK:
            return 'No se ha podido establecer conexión con el servidor, intenta de nuevo más tarde';
        default:
            return 'Ha ocurrido un error inesperado, intenta de nuevo más tarde';
    }
};

export const mapEnvelopeCodeToMessage = (code: string): string => {
    const codesMapping: Record<string, string> = {
        authorization_error: 'No tienes permisos para realizar esta acción',
        generic_error:
            'Ha ocurrido un error inesperado, intenta de nuevo más tarde',
        http_error:
            'Ha ocurrido un error inesperado, intenta de nuevo más tarde',
        validation_error:
            'La información proporcionada no es válida. Por favor, verifica los campos e inténtalo de nuevo.',
    };

    return codesMapping[code] ?? 'Un error desconocido ha ocurrido';
};
