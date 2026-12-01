import * as _z from 'zod';

_z.config({
    customError: (issue) => {
        switch (issue.code) {
            case 'invalid_format': {
                if (issue.format === 'email') {
                    return 'El correo electrónico no es válido';
                }

                return 'El formato ingresado no es válido';
            }

            case 'invalid_type':
                return 'Has ingresado un valor inválido';

            case 'too_big':
                return `El campo debe tener máximo ${issue.maximum} caracteres`;

            case 'too_small': {
                const minimum = issue.minimum;

                if (minimum === 1) {
                    return 'El campo es obligatorio';
                }

                let sustantive = '';

                if (issue.origin === 'string') {
                    sustantive = 'caracteres';
                } else if (issue.origin === 'array') {
                    sustantive = 'elementos';
                }

                return `El campo es obligatorio y debe tener mínimo ${issue.minimum} ${sustantive}`;
            }
        }

        return undefined;
    },
});

export { _z as z };
