import { useMutation } from '@tanstack/react-query';
import { deleteResumeSection } from '@/api/resumes';

export const useDeleteResumeSection = () =>
    useMutation({
        mutationFn: deleteResumeSection,
    });
