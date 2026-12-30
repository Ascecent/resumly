import { useMutation } from '@tanstack/react-query';
import { uploadResumePhoto } from '@/api/resumes';

export const useUploadResumePhoto = () =>
    useMutation({
        mutationFn: uploadResumePhoto,
    });
