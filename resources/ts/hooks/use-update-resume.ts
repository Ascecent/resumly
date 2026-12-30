import { useMutation } from '@tanstack/react-query';
import { updateResume } from '@/api/resumes';

export const useUpdateResume = () =>
    useMutation({
        mutationFn: updateResume,
    });
