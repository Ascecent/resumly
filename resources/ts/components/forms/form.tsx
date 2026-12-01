import type { ReactNode } from 'react';
import type {
    DefaultValues,
    FieldValues,
    Resolver,
    SubmitHandler,
    UseFormReturn,
} from 'react-hook-form';
import type { ZodType } from 'zod';

import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { cn } from '@/utils/cn';

interface FormProps<TFieldValues extends FieldValues> {
    children: ((methods: UseFormReturn<TFieldValues>) => ReactNode) | ReactNode;
    className?: string;
    defaultValues?: DefaultValues<TFieldValues>;
    id?: string;
    onSubmit: (
        values: TFieldValues,
        methods: UseFormReturn<TFieldValues>,
    ) => Promise<void> | void;
    validationSchema: ZodType;
}

export const Form = <TFieldValues extends FieldValues>({
    children,
    className,
    defaultValues,
    id,
    onSubmit,
    validationSchema,
}: FormProps<TFieldValues>) => {
    const methods = useForm<TFieldValues>({
        defaultValues,
        mode: 'onTouched',
        resolver: zodResolver(
            validationSchema as never,
        ) as unknown as Resolver<TFieldValues>,
        reValidateMode: 'onBlur',
    });

    const handleValid: SubmitHandler<TFieldValues> = async (values) => {
        await onSubmit(values, methods);
    };

    return (
        <FormProvider {...methods}>
            <form
                className={cn(className)}
                id={id}
                noValidate
                onSubmit={methods.handleSubmit(handleValid)}
            >
                {typeof children === 'function' ? children(methods) : children}
            </form>
        </FormProvider>
    );
};
