import { useMutation } from '@tanstack/react-query';
import { removeResumeLocale } from '@/api/resumes';

export const useRemoveResumeLocale = () =>
    useMutation({
        mutationFn: removeResumeLocale,
    });
