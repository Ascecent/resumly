import { DialogTitle, IconButton } from '@mui/material';
import { X } from 'lucide-react';

interface DialogHeaderProps {
    title: string;
    onClose: () => void;
    disabled?: boolean;
}

export const DialogHeader = ({
    title,
    onClose,
    disabled = false,
}: DialogHeaderProps) => (
    <DialogTitle className="flex items-center justify-between gap-4">
        <span className="text-xl font-extrabold text-neutral-950">{title}</span>
        <IconButton
            size="small"
            aria-label="Close"
            disabled={disabled}
            onClick={onClose}
            className="rounded-lg! p-2! text-neutral-600!"
        >
            <X size={18} />
        </IconButton>
    </DialogTitle>
);
