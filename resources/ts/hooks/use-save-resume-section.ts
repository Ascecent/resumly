import { useMutation } from '@tanstack/react-query';
import { saveResumeSection } from '@/api/resumes';

export const useSaveResumeSection = () =>
    useMutation({
        mutationFn: saveResumeSection,
    });
