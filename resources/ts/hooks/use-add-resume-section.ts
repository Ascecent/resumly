import { useMutation } from '@tanstack/react-query';
import { addResumeSection } from '@/api/resumes';

export const useAddResumeSection = () =>
    useMutation({
        mutationFn: addResumeSection,
    });
