import { ToastManager } from '@/lib/toast';
import type { JsonWrapper } from '@/types/json-wrapper';
import {
    mapAxiosErrorToMessage,
    mapEnvelopeCodeToMessage,
} from '@/utils/axios-utils';
import _axios from 'axios';

const axios = _axios.create({
    headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
    },
    withCredentials: true,
    xsrfCookieName: 'XSRF-TOKEN',
    xsrfHeaderName: 'X-XSRF-TOKEN',
});

axios.interceptors.request.use((config) => {
    if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
        config.headers.delete('Content-Type');
    }

    return config;
});

axios.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
        console.error(error);

        if (!_axios.isAxiosError(error)) {
            ToastManager.error(
                '¡Hubo un error inesperado al realizar la petición!',
            );

            return Promise.reject(error);
        }

        if (!error.response) {
            const message = mapAxiosErrorToMessage(error);

            if (message) {
                ToastManager.error(message);
            }

            return Promise.reject(error);
        }

        const requestConfig = error.config as
            | { skipErrorToast?: boolean }
            | undefined;

        if (requestConfig?.skipErrorToast) {
            return Promise.reject(error);
        }

        const envelope = error.response.data as
            | Partial<JsonWrapper>
            | undefined;
        const fieldErrors = envelope?.errors
            ? Object.values(envelope.errors).flat()
            : [];
        const firstFieldError = fieldErrors.find(
            (message): message is string => message !== '',
        );
        const responseMessage = envelope?.message;

        if (firstFieldError) {
            ToastManager.error(firstFieldError);
        } else if (responseMessage) {
            ToastManager.error(responseMessage);
        } else if (envelope?.code) {
            ToastManager.error(mapEnvelopeCodeToMessage(envelope.code));
        } else {
            ToastManager.error(
                '¡Hubo un error inesperado al realizar la petición!',
            );
        }

        return Promise.reject(error);
    },
);

declare module 'axios' {
    interface AxiosRequestConfig {
        skipErrorToast?: boolean;
    }
}

export { axios };
