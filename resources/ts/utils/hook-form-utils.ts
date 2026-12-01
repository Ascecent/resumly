import type { FieldValues, Path, UseFormReturn } from 'react-hook-form';

export type Errors = Record<string, string[]>;

export const mapValidationErrors = <TFieldValues extends FieldValues>(
    errors: Errors,
    methods: UseFormReturn<TFieldValues>,
): void => {
    Object.entries(errors).forEach(([field, message]) => {
        methods.setError(field as Path<TFieldValues>, {
            message: message[0],
            type: 'manual',
        });
    });
};
