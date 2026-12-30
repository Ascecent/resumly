import { useMutation } from '@tanstack/react-query';
import { downloadResumePdf } from '@/api/resumes';

export const useDownloadResumePdf = () =>
    useMutation({
        mutationFn: downloadResumePdf,
    });
