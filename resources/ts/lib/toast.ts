import { toast } from 'sonner';

export const ToastManager = {
    error(message: string) {
        toast.error(message);
    },
    info(message: string) {
        toast.info(message);
    },
    success(message: string) {
        toast.success(message);
    },
    warning(message: string) {
        toast.warning(message);
    },
};
