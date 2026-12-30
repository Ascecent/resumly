import { useMutation } from '@tanstack/react-query';
import { addResumeLocale } from '@/api/resumes';

export const useAddResumeLocale = () =>
    useMutation({
        mutationFn: addResumeLocale,
    });
