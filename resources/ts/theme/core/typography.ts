import type { TypographyVariantsOptions } from '@mui/material/styles';

import { pxToRem, responsiveFontSizes } from '../styles/utils';

declare module '@mui/material/styles' {
	interface ThemeVars {
		typography: Theme['typography'];
	}
	interface TypographyVariants {
		fontSecondaryFamily: React.CSSProperties['fontFamily'];
		fontWeightSemiBold: React.CSSProperties['fontWeight'];
	}
	interface TypographyVariantsOptions {
		fontSecondaryFamily?: React.CSSProperties['fontFamily'];
		fontWeightSemiBold?: React.CSSProperties['fontWeight'];
	}
}

const systemFallbacks =
	'-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

export const primaryFont = `"Instrument Sans", ${systemFallbacks}`;
export const secondaryFont = `"Instrument Sans", ${systemFallbacks}`;

export const typography: TypographyVariantsOptions = {
	body1: {
		fontSize: pxToRem(16),
		fontWeight: 400,
		lineHeight: 1.5,
	},
	body2: {
		fontSize: pxToRem(14),
		fontWeight: 400,
		lineHeight: 1.57,
	},
	button: {
		fontSize: pxToRem(14),
		fontWeight: 600,
		lineHeight: 1.71,
		textTransform: 'none',
	},
	caption: {
		fontSize: pxToRem(12),
		fontWeight: 500,
		lineHeight: 1.5,
	},
	fontFamily: primaryFont,
	fontSecondaryFamily: secondaryFont,
	fontWeightBold: '700',
	fontWeightLight: '300',
	fontWeightMedium: '500',
	fontWeightRegular: '400',
	fontWeightSemiBold: '600',
	h1: {
		fontFamily: secondaryFont,
		fontSize: pxToRem(40),
		fontWeight: 700,
		letterSpacing: '-0.02em',
		lineHeight: 1.2,
		...responsiveFontSizes({ lg: 56, md: 48, sm: 40 }),
	},
	h2: {
		fontFamily: secondaryFont,
		fontSize: pxToRem(32),
		fontWeight: 700,
		letterSpacing: '-0.01em',
		lineHeight: 1.25,
		...responsiveFontSizes({ lg: 40, md: 36, sm: 32 }),
	},
	h3: {
		fontFamily: secondaryFont,
		fontSize: pxToRem(24),
		fontWeight: 700,
		lineHeight: 1.33,
		...responsiveFontSizes({ lg: 28, md: 26, sm: 24 }),
	},
	h4: {
		fontFamily: secondaryFont,
		fontSize: pxToRem(20),
		fontWeight: 700,
		lineHeight: 1.4,
		...responsiveFontSizes({ lg: 22, md: 21, sm: 20 }),
	},
	h5: {
		fontFamily: secondaryFont,
		fontSize: pxToRem(18),
		fontWeight: 700,
		lineHeight: 1.44,
		...responsiveFontSizes({ lg: 18, md: 18, sm: 17 }),
	},
	h6: {
		fontFamily: secondaryFont,
		fontSize: pxToRem(16),
		fontWeight: 700,
		lineHeight: 1.5,
		...responsiveFontSizes({ lg: 16, md: 16, sm: 16 }),
	},
	overline: {
		fontSize: pxToRem(12),
		fontWeight: 600,
		letterSpacing: '0.5px',
		lineHeight: 1.5,
		textTransform: 'uppercase',
	},
	subtitle1: {
		fontSize: pxToRem(16),
		fontWeight: 500,
		lineHeight: 1.5,
	},
	subtitle2: {
		fontSize: pxToRem(14),
		fontWeight: 600,
		lineHeight: 22 / 14,
	},
};
