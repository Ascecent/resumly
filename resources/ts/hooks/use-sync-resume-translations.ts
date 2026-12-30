import { useMutation } from '@tanstack/react-query';
import { syncResumeTranslations } from '@/api/resumes';

export const useSyncResumeTranslations = () =>
    useMutation({
        mutationFn: syncResumeTranslations,
    });
