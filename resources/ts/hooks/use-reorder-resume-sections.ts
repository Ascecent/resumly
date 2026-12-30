import { useMutation } from '@tanstack/react-query';
import { reorderResumeSections } from '@/api/resumes';

export const useReorderResumeSections = () =>
    useMutation({
        mutationFn: reorderResumeSections,
    });
