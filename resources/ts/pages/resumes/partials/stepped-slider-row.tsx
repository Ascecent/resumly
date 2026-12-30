import { Box, IconButton, Typography } from '@mui/material';
import { Minus, Plus } from 'lucide-react';

interface SteppedSliderRowProps {
    label: string;
    value: number;
    display: string;
    min: number;
    max: number;
    step: number;
    onChange: (value: number) => void;
}

export const SteppedSliderRow = ({
    label,
    value,
    display,
    min,
    max,
    step,
    onChange,
}: SteppedSliderRowProps) => {
    const steps = Math.round((max - min) / step);
    const currentIndex = Math.max(
        0,
        Math.min(steps, Math.round((value - min) / step)),
    );

    const handleDecrement = () => {
        const next = Math.max(min, Number((value - step).toFixed(2)));
        onChange(next);
    };

    const handleIncrement = () => {
        const next = Math.min(max, Number((value + step).toFixed(2)));
        onChange(next);
    };

    return (
        <Box className="flex flex-col gap-2">
            <Box className="flex items-center justify-between gap-2">
                <Typography className="text-sm! font-semibold! text-neutral-800!">
                    {label}
                </Typography>
                <Typography className="text-sm! font-semibold! text-neutral-600!">
                    {display}
                </Typography>
            </Box>

            <Box className="flex items-center gap-2">
                <Box className="flex flex-1 items-center gap-0.5 rounded-xl bg-[#f1f5f9] p-1">
                    {Array.from({ length: steps + 1 }).map((_, index) => {
                        const target = Number((min + index * step).toFixed(2));
                        const isSelected = index === currentIndex;

                        return (
                            <button
                                key={target}
                                type="button"
                                aria-label={`${label} ${target}`}
                                onClick={() => onChange(target)}
                                className={
                                    isSelected
                                        ? 'h-7 flex-1 cursor-pointer rounded-md bg-[#0f766e] transition-colors'
                                        : 'h-7 flex-1 cursor-pointer rounded-md transition-colors hover:bg-neutral-200/80'
                                }
                            />
                        );
                    })}
                </Box>

                <IconButton
                    size="small"
                    aria-label={`Decrease ${label}`}
                    disabled={value <= min}
                    onClick={handleDecrement}
                    className="rounded-lg! border! border-neutral-200! p-2!"
                >
                    <Minus size={15} />
                </IconButton>
                <IconButton
                    size="small"
                    aria-label={`Increase ${label}`}
                    disabled={value >= max}
                    onClick={handleIncrement}
                    className="rounded-lg! border! border-neutral-200! p-2!"
                >
                    <Plus size={15} />
                </IconButton>
            </Box>
        </Box>
    );
};
