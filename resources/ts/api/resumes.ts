import { route } from 'ziggy-js';
import { axios } from '@/lib/axios';
import type { JsonWrapper } from '@/types/json-wrapper';
import type { SaveResult } from '@/types/resume';

export interface UpdateResumePayload {
    resumeId: string;
    body: Record<string, unknown>;
}

export interface UploadResumePhotoPayload {
    resumeId: string;
    data: FormData;
}

export interface AddResumeSectionPayload {
    resumeId: string;
    body: Record<string, unknown>;
}

export interface SaveResumeSectionPayload {
    resumeId: string;
    sectionId: string;
    body: Record<string, unknown>;
}

export interface DeleteResumeSectionPayload {
    resumeId: string;
    sectionId: string;
    locale: string;
}

export interface ReorderResumeSectionsPayload {
    resumeId: string;
    body: Record<string, unknown>;
}

export interface AddResumeLocalePayload {
    resumeId: string;
    body: Record<string, unknown>;
}

export interface RemoveResumeLocalePayload {
    resumeId: string;
    locale: string;
}

export interface SyncResumeTranslationsPayload {
    resumeId: string;
    body: Record<string, unknown>;
}

export interface DownloadResumePdfPayload {
    resumeId: string;
    locale: string;
}

export const updateResume = async ({
    resumeId,
    body,
}: UpdateResumePayload): Promise<SaveResult> => {
    const response = await axios.patch<JsonWrapper<SaveResult>>(
        route('resumes.update', { resume: resumeId }),
        body,
    );

    return response.data.data;
};

export const uploadResumePhoto = async ({
    resumeId,
    data,
}: UploadResumePhotoPayload): Promise<SaveResult> => {
    const response = await axios.post<JsonWrapper<SaveResult>>(
        route('resumes.photo.store', { resume: resumeId }),
        data,
    );

    return response.data.data;
};

export const addResumeSection = async ({
    resumeId,
    body,
}: AddResumeSectionPayload): Promise<SaveResult> => {
    const response = await axios.post<JsonWrapper<SaveResult>>(
        route('resumes.sections.store', { resume: resumeId }),
        body,
    );

    return response.data.data;
};

export const saveResumeSection = async ({
    resumeId,
    sectionId,
    body,
}: SaveResumeSectionPayload): Promise<SaveResult> => {
    const response = await axios.patch<JsonWrapper<SaveResult>>(
        route('resumes.sections.update', {
            resume: resumeId,
            section: sectionId,
        }),
        body,
    );

    return response.data.data;
};

export const deleteResumeSection = async ({
    resumeId,
    sectionId,
    locale,
}: DeleteResumeSectionPayload): Promise<SaveResult> => {
    const response = await axios.delete<JsonWrapper<SaveResult>>(
        route('resumes.sections.destroy', {
            resume: resumeId,
            section: sectionId,
            locale,
        }),
    );

    return response.data.data;
};

export const reorderResumeSections = async ({
    resumeId,
    body,
}: ReorderResumeSectionsPayload): Promise<SaveResult> => {
    const response = await axios.patch<JsonWrapper<SaveResult>>(
        route('resumes.sections.reorder', { resume: resumeId }),
        body,
    );

    return response.data.data;
};

export const addResumeLocale = async ({
    resumeId,
    body,
}: AddResumeLocalePayload): Promise<SaveResult> => {
    const response = await axios.post<JsonWrapper<SaveResult>>(
        route('resumes.locales.store', { resume: resumeId }),
        body,
    );

    return response.data.data;
};

export const removeResumeLocale = async ({
    resumeId,
    locale,
}: RemoveResumeLocalePayload): Promise<SaveResult> => {
    const response = await axios.delete<JsonWrapper<SaveResult>>(
        route('resumes.locales.destroy', {
            resume: resumeId,
            locale,
        }),
    );

    return response.data.data;
};

export const syncResumeTranslations = async ({
    resumeId,
    body,
}: SyncResumeTranslationsPayload): Promise<SaveResult> => {
    const response = await axios.post<JsonWrapper<SaveResult>>(
        route('resumes.translations.store', { resume: resumeId }),
        body,
    );

    return response.data.data;
};

export const downloadResumePdf = async ({
    resumeId,
    locale,
}: DownloadResumePdfPayload): Promise<{
    blob: Blob;
    filename: string | null;
}> => {
    const response = await axios.get<Blob>(
        route('resumes.pdf', {
            resume: resumeId,
            locale,
        }),
        { responseType: 'blob' },
    );

    const disposition = String(response.headers['content-disposition'] ?? '');
    const match = disposition.match(/filename="?([^";]+)"?/i);

    return {
        blob: response.data,
        filename: match?.[1] ?? null,
    };
};
