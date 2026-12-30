import {
    alertClasses,
    alpha,
    filledInputClasses,
    inputLabelClasses,
    SvgIcon,
} from '@mui/material';
import type { SvgIconProps } from '@mui/material';
import type { Components, Theme } from '@mui/material/styles';
import type {} from '@mui/x-date-pickers/themeAugmentation';
import { Calendar, X } from 'lucide-react';

import { varAlpha } from '../styles/utils';
import { baseAction, common, error, neutral, primary } from './palette';

const PickerCalendarIcon = () => <Calendar size={16} />;

const PickerClearIcon = () => <X size={14} />;

// Custom checkbox icons
const CheckboxCheckedIcon = (props: SvgIconProps) => (
    <SvgIcon {...props}>
        <path d="M17 2a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm-1.625 7.255-4.13 4.13-1.75-1.75a.881.881 0 0 0-1.24 0c-.34.34-.34.89 0 1.24l2.38 2.37c.17.17.39.25.61.25.23 0 .45-.08.62-.25l4.75-4.75c.34-.34.34-.89 0-1.24a.881.881 0 0 0-1.24 0Z" />
    </SvgIcon>
);

const CheckboxUncheckedIcon = (props: SvgIconProps) => (
    <SvgIcon {...props}>
        <path d="M17.9 2.318A5 5 0 0 1 22.895 7.1l.005.217v10a5 5 0 0 1-4.783 4.995l-.217.005h-10a5 5 0 0 1-4.995-4.783l-.005-.217v-10a5 5 0 0 1 4.783-4.996l.217-.004h10Zm-.5 1.5h-9a4 4 0 0 0-4 4v9a4 4 0 0 0 4 4h9a4 4 0 0 0 4-4v-9a4 4 0 0 0-4-4Z" />
    </SvgIcon>
);

const CheckboxIndeterminateIcon = (props: SvgIconProps) => (
    <SvgIcon {...props}>
        <path d="M17,2 C19.7614,2 22,4.23858 22,7 L22,7 L22,17 C22,19.7614 19.7614,22 17,22 L17,22 L7,22 C4.23858,22 2,19.7614 2,17 L2,17 L2,7 C2,4.23858 4.23858,2 7,2 L7,2 Z M15,11 L9,11 C8.44772,11 8,11.4477 8,12 C8,12.5523 8.44772,13 9,13 L15,13 C15.5523,13 16,12.5523 16,12 C16,11.4477 15.5523,11 15,11 Z" />
    </SvgIcon>
);

// Custom radio icons
const RadioCheckedIcon = (props: SvgIconProps) => (
    <SvgIcon {...props}>
        <path
            clipRule="evenodd"
            d="M12 2C6.477 2 2 6.477 2 12C2 17.523 6.477 22 12 22C17.523 22 22 17.523 22 12C22 6.477 17.523 2 12 2ZM12 8C10.9391 8 9.92172 8.42143 9.17157 9.17157C8.42143 9.92172 8 10.9391 8 12C8 13.0609 8.42143 14.0783 9.17157 14.8284C9.92172 15.5786 10.9391 16 12 16C13.0609 16 14.0783 15.5786 14.8284 14.8284C15.5786 14.0783 16 13.0609 16 12C16 10.9391 15.5786 9.92172 14.8284 9.17157C14.0783 8.42143 13.0609 8 12 8Z"
            fill="currentColor"
            fillRule="evenodd"
        />
    </SvgIcon>
);

const RadioUncheckedIcon = (props: SvgIconProps) => (
    <SvgIcon {...props}>
        <path
            d="M12 2C13.9778 2 15.9112 2.58649 17.5557 3.6853C19.2002 4.78412 20.4819 6.3459 21.2388 8.17317C21.9957 10.0004 22.1937 12.0111 21.8079 13.9509C21.422 15.8907 20.4696 17.6725 19.0711 19.0711C17.6725 20.4696 15.8907 21.422 13.9509 21.8079C12.0111 22.1937 10.0004 21.9957 8.17317 21.2388C6.3459 20.4819 4.78412 19.2002 3.6853 17.5557C2.58649 15.9112 2 13.9778 2 12C2 6.477 6.477 2 12 2ZM12 3.5C9.74566 3.5 7.58365 4.39553 5.98959 5.98959C4.39553 7.58365 3.5 9.74566 3.5 12C3.5 14.2543 4.39553 16.4163 5.98959 18.0104C7.58365 19.6045 9.74566 20.5 12 20.5C14.2543 20.5 16.4163 19.6045 18.0104 18.0104C19.6045 16.4163 20.5 14.2543 20.5 12C20.5 9.74566 19.6045 7.58365 18.0104 5.98959C16.4163 4.39553 14.2543 3.5 12 3.5Z"
            fill="currentColor"
        />
    </SvgIcon>
);

const tintedColorStyles = (main: string, dark: string) => ({
    backgroundColor: alpha(main, 0.12),
    border: `1px solid ${alpha(main, 0.24)}`,
    color: dark,
});

const alertSeverities = ['error', 'info', 'success', 'warning'] as const;

const alertColorClass = {
    error: alertClasses.colorError,
    info: alertClasses.colorInfo,
    success: alertClasses.colorSuccess,
    warning: alertClasses.colorWarning,
} as const;

const softAlertOverrides = (theme: Theme) =>
    Object.fromEntries(
        alertSeverities.map((severity) => {
            const paletteColor = theme.palette[severity];
            const foreground =
                severity === 'warning'
                    ? paletteColor.darker
                    : paletteColor.dark;

            return [
                `&.${alertColorClass[severity]}`,
                {
                    [`& .${alertClasses.icon}`]: {
                        color: foreground,
                    },
                    backgroundColor: alpha(paletteColor.lighter, 0.4),
                    border: `1px solid ${foreground}`,
                    color: foreground,
                },
            ];
        }),
    );

const MuiAlert: Components<Theme>['MuiAlert'] = {
    styleOverrides: {
        filled: ({ theme }) =>
            Object.fromEntries(
                alertSeverities.map((severity) => [
                    `&.${alertColorClass[severity]}`,
                    {
                        border: `1px solid ${theme.palette[severity].darker}`,
                    },
                ]),
            ),
        outlined: ({ theme }) => softAlertOverrides(theme),
        standard: ({ theme }) => softAlertOverrides(theme),
    },
};

const inputTypography = {
    fontSize: 14,
    fontWeight: 500,
    lineHeight: '24px',
} as const;

const MuiCssBaseline: Components<Theme>['MuiCssBaseline'] = {
    styleOverrides: {
        '#nprogress .bar': {
            backgroundColor: primary.main,
            height: 3,
            zIndex: 2000,
        },
        '#root, #app': {
            display: 'flex',
            flex: '1 1 auto',
            flexDirection: 'column',
            height: '100%',
        },
        body: {
            display: 'flex',
            flex: '1 1 auto',
            flexDirection: 'column',
            minHeight: '100%',
            MozOsxFontSmoothing: 'grayscale',
            WebkitFontSmoothing: 'antialiased',
        },
        html: {
            display: 'flex',
            flexDirection: 'column',
            minHeight: '100%',
        },
    },
};

const MuiBackdrop: Components<Theme>['MuiBackdrop'] = {
    styleOverrides: {
        invisible: {
            background: 'transparent',
        },
        root: ({ theme }) => ({
            backgroundColor: varAlpha(
                theme.vars.palette.grey['900Channel'],
                0.8,
            ),
        }),
    },
};

const MuiAvatar: Components<Theme>['MuiAvatar'] = {
    styleOverrides: {
        root: {
            fontSize: 14,
            fontWeight: 600,
        },
    },
};

const MuiButton: Components<Theme>['MuiButton'] = {
    defaultProps: {
        disableElevation: true,
    },
    styleOverrides: {
        root: {
            borderRadius: 12,
            textTransform: 'none',
        },
        sizeLarge: {
            padding: '11px 24px',
        },
        sizeMedium: {
            padding: '8px 20px',
        },
        sizeSmall: {
            padding: '6px 16px',
        },
    },
};

const MuiCard: Components<Theme>['MuiCard'] = {
    styleOverrides: {
        root: ({ theme }) => ({
            borderRadius: 10,
            boxShadow: theme.customShadows.card,
            position: 'relative',
            zIndex: 0,
        }),
    },
};

const MuiCardContent: Components<Theme>['MuiCardContent'] = {
    styleOverrides: {
        root: {
            '&:last-child': {
                paddingBottom: '24px',
            },
            padding: '24px',
        },
    },
};

const MuiCardHeader: Components<Theme>['MuiCardHeader'] = {
    defaultProps: {
        slotProps: {
            subheader: { variant: 'body2' },
            title: { variant: 'h6' },
        },
    },
    styleOverrides: {
        root: {
            padding: '32px 24px 16px',
        },
    },
};

const MuiCheckbox: Components<Theme>['MuiCheckbox'] = {
    defaultProps: {
        checkedIcon: <CheckboxCheckedIcon />,
        icon: <CheckboxUncheckedIcon />,
        indeterminateIcon: <CheckboxIndeterminateIcon />,
        size: 'small',
    },
};

const MuiChip: Components<Theme>['MuiChip'] = {
    styleOverrides: {
        filled: ({ theme }) => {
            const colors = [
                'primary',
                'secondary',
                'info',
                'success',
                'warning',
                'error',
            ] as const;

            return {
                fontWeight: 600,
                textTransform: 'uppercase',
                ...Object.fromEntries(
                    colors.map((color) => [
                        `&.MuiChip-color${color.charAt(0).toUpperCase()}${color.slice(1)}`,
                        tintedColorStyles(
                            theme.palette[color].main,
                            theme.palette[color].dark,
                        ),
                    ]),
                ),
                '&.MuiChip-colorDefault': tintedColorStyles(
                    neutral[500],
                    neutral[700],
                ),
            };
        },
    },
};

const MuiFilledInput: Components<Theme>['MuiFilledInput'] = {
    styleOverrides: {
        input: {
            ...inputTypography,
            '&:-webkit-autofill': {
                WebkitBoxShadow: 'none',
                WebkitTextFillColor: 'inherit',
            },
        },
        root: {
            '&:after': {
                display: 'none',
            },
            '&:before': {
                display: 'none',
            },
            '&:hover': {
                backgroundColor: common.white,
            },
            [`&.${filledInputClasses.disabled}`]: {
                [`& .${filledInputClasses.input}`]: {
                    cursor: 'not-allowed',
                    WebkitTextFillColor: baseAction.disabled,
                },
                backgroundColor: baseAction.disabledBackground,
                color: baseAction.disabled,
            },
            [`&.${filledInputClasses.error}.${filledInputClasses.focused}`]: {
                boxShadow: `0 0 0 1px ${error.main}`,
            },
            [`&.${filledInputClasses.error}`]: {
                borderColor: error.main,
                boxShadow: `0 0 0 1px ${error.main}`,
            },
            [`&.${filledInputClasses.focused}`]: {
                backgroundColor: common.white,
                borderColor: primary.main,
                boxShadow: `0 0 0 2px ${primary.main}`,
            },
            backgroundColor: common.white,
            borderColor: neutral[200],
            borderRadius: 8,
            borderStyle: 'solid',
            borderWidth: 1,
            overflow: 'hidden',
        },
    },
};

const MuiFormControlLabel: Components<Theme>['MuiFormControlLabel'] = {
    styleOverrides: {
        label: ({ theme }) => ({
            ...theme.typography.body2,
        }),
    },
};

const MuiFormLabel: Components<Theme>['MuiFormLabel'] = {
    styleOverrides: {
        root: {
            [`&.${inputLabelClasses.disabled}`]: {
                color: baseAction.disabled,
            },
            [`&.${inputLabelClasses.filled}`]: {
                transform: 'translate(12px, 18px) scale(1)',
            },
            [`&.${inputLabelClasses.shrink}`]: {
                [`&.${inputLabelClasses.filled}`]: {
                    transform: 'translate(12px, 6px) scale(0.85)',
                },
                [`&.${inputLabelClasses.outlined}`]: {
                    transform: 'translate(14px, -9px) scale(0.85)',
                },
            },
            fontSize: 14,
            fontWeight: 500,
        },
    },
};

const MuiIconButton: Components<Theme>['MuiIconButton'] = {
    styleOverrides: {
        colorError: tintedColorStyles(error.main, error.dark),
        colorInfo: ({ theme }) =>
            tintedColorStyles(theme.palette.info.main, theme.palette.info.dark),
        colorPrimary: tintedColorStyles(primary.main, primary.dark),
        colorSecondary: ({ theme }) =>
            tintedColorStyles(
                theme.palette.secondary.main,
                theme.palette.secondary.dark,
            ),
        colorSuccess: ({ theme }) =>
            tintedColorStyles(
                theme.palette.success.main,
                theme.palette.success.dark,
            ),
        colorWarning: ({ theme }) =>
            tintedColorStyles(
                theme.palette.warning.main,
                theme.palette.warning.dark,
            ),
    },
};

const MuiInput: Components<Theme>['MuiInput'] = {
    styleOverrides: {
        input: inputTypography,
    },
};

const MuiInputBase: Components<Theme>['MuiInputBase'] = {
    styleOverrides: {
        input: inputTypography,
    },
};

const MuiLink: Components<Theme>['MuiLink'] = {
    defaultProps: { underline: 'hover' },
};

const MuiMenuItem: Components<Theme>['MuiMenuItem'] = {
    styleOverrides: {
        root: ({ theme }) => ({
            ...theme.typography.body2,
        }),
    },
};

const MuiOutlinedInput: Components<Theme>['MuiOutlinedInput'] = {
    styleOverrides: {
        input: {
            ...inputTypography,
            '&:-webkit-autofill': {
                WebkitBoxShadow: 'none',
                WebkitTextFillColor: 'inherit',
            },
        },
        notchedOutline: {
            borderColor: neutral[200],
        },
        root: {
            '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: neutral[200],
            },
            '&.Mui-error .MuiOutlinedInput-notchedOutline': {
                borderColor: error.main,
                borderWidth: 2,
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: primary.main,
                borderWidth: 2,
            },
        },
    },
};

const MuiPaper: Components<Theme>['MuiPaper'] = {
    defaultProps: {
        elevation: 0,
    },
    styleOverrides: {
        outlined: {
            borderColor: varAlpha(neutral['500Channel'], 0.16),
        },
        root: { backgroundImage: 'none' },
    },
};

const MuiRadio: Components<Theme>['MuiRadio'] = {
    defaultProps: {
        checkedIcon: <RadioCheckedIcon />,
        icon: <RadioUncheckedIcon />,
        size: 'small',
    },
};

const MuiTab: Components<Theme>['MuiTab'] = {
    styleOverrides: {
        root: {
            '&:not(:last-of-type)': {
                marginRight: 24,
            },
            fontWeight: 600,
            minWidth: 'auto',
            paddingLeft: 0,
            paddingRight: 0,
            textTransform: 'none',
        },
    },
};

const MuiDateField: Components<Theme>['MuiDateField'] = {
    defaultProps: {
        clearable: true,
    },
};

const MuiDatePicker: Components<Theme>['MuiDatePicker'] = {
    defaultProps: {
        slots: {
            openPickerIcon: PickerCalendarIcon,
            clearIcon: PickerClearIcon,
        },
    },
};

const MuiPickersTextField: Components<Theme>['MuiPickersTextField'] = {
    defaultProps: {
        variant: 'outlined',
        size: 'small',
        fullWidth: true,
    },
};

const MuiPickersOutlinedInput: Components<Theme>['MuiPickersOutlinedInput'] = {
    styleOverrides: {
        root: {
            borderRadius: 12,
            backgroundColor: '#f1f5f9',
            fontSize: '0.9375rem',
            color: neutral[900],
            transition: 'background-color 150ms ease, box-shadow 150ms ease',
            '&:hover': {
                backgroundColor: '#e2e8f0',
            },
            '&:hover .MuiPickersOutlinedInput-notchedOutline': {
                borderColor: 'transparent',
            },
            '&.Mui-focused': {
                backgroundColor: common.white,
            },
            '&.Mui-focused .MuiPickersOutlinedInput-notchedOutline': {
                borderColor: neutral[400],
                borderWidth: 1,
            },
            '&.Mui-disabled': {
                backgroundColor: '#f1f5f9',
                opacity: 0.5,
            },
        },
        notchedOutline: {
            borderColor: 'transparent',
        },
        sectionsContainer: {
            paddingTop: 11,
            paddingBottom: 11,
        },
    },
};

const MuiPickerPopper: Components<Theme>['MuiPickerPopper'] = {
    styleOverrides: {
        paper: {
            marginTop: 6,
            borderRadius: 16,
            border: '1px solid rgba(15, 23, 42, 0.08)',
            boxShadow:
                '0 12px 32px -4px rgba(15, 23, 42, 0.14), 0 4px 12px -2px rgba(15, 23, 42, 0.06)',
        },
    },
};

const MuiTextField: Components<Theme>['MuiTextField'] = {
    defaultProps: {
        variant: 'filled',
    },
};

export const components = {
    MuiAlert,
    MuiAvatar,
    MuiBackdrop,
    MuiButton,
    MuiCard,
    MuiCardContent,
    MuiCardHeader,
    MuiCheckbox,
    MuiChip,
    MuiCssBaseline,
    MuiDateField,
    MuiDatePicker,
    MuiFilledInput,
    MuiFormControlLabel,
    MuiFormLabel,
    MuiIconButton,
    MuiInput,
    MuiInputBase,
    MuiLink,
    MuiMenuItem,
    MuiOutlinedInput,
    MuiPaper,
    MuiPickerPopper,
    MuiPickersOutlinedInput,
    MuiPickersTextField,
    MuiRadio,
    MuiTab,
    MuiTextField,
};
