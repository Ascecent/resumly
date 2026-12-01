import type { Color } from '@mui/material';
import type { ColorSystemOptions } from '@mui/material/styles';

import { createPaletteChannel, varAlpha } from '../styles/utils';
import COLORS from './colors.json';

declare module '@mui/material/styles' {
	interface CommonColors {
		blackChannel: string;
		whiteChannel: string;
	}
	interface Palette {
		neutral: Color;
	}
	interface PaletteColor {
		darker: string;
		darkerChannel: string;
		lighter: string;
		lighterChannel: string;
	}
	interface PaletteOptions {
		neutral?: Partial<Color>;
	}
	interface SimplePaletteColorOptions {
		darker: string;
		darkerChannel: string;
		lighter: string;
		lighterChannel: string;
	}
	interface ThemeVars {
		transitions: Theme['transitions'];
	}
	interface TypeBackground {
		neutral: string;
		neutralChannel: string;
	}
	interface TypeText {
		disabledChannel: string;
	}
}

declare module '@mui/material' {
	interface Color {
		['100Channel']: string;
		['200Channel']: string;
		['300Channel']: string;
		['400Channel']: string;
		['500Channel']: string;
		['50Channel']: string;
		['600Channel']: string;
		['700Channel']: string;
		['800Channel']: string;
		['900Channel']: string;
	}
}

export type ColorType =
	| 'error'
	| 'info'
	| 'primary'
	| 'secondary'
	| 'success'
	| 'warning';

export const neutral = createPaletteChannel(COLORS.neutral);

/** Alias so existing `grey[...]` overrides keep working. */
export const grey = neutral;

export const primary = createPaletteChannel(COLORS.primary);

export const secondary = createPaletteChannel(COLORS.secondary);

export const info = createPaletteChannel(COLORS.info);

export const success = createPaletteChannel(COLORS.success);

export const warning = createPaletteChannel(COLORS.warning);

export const error = createPaletteChannel(COLORS.error);

export const common = createPaletteChannel(COLORS.common);

export const text = {
	light: createPaletteChannel({
		disabled: neutral[500],
		primary: neutral[900],
		secondary: neutral[700],
	}),
};

export const background = {
	light: createPaletteChannel({
		default: '#FFFFFF',
		neutral: neutral[100],
		paper: '#FFFFFF',
	}),
};

export const baseAction = {
	disabled: varAlpha(neutral['900Channel'], 0.38),
	disabledBackground: varAlpha(neutral['900Channel'], 0.12),
	disabledOpacity: 0.48,
	focus: varAlpha(neutral['900Channel'], 0.12),
	hover: varAlpha(neutral['900Channel'], 0.04),
	hoverOpacity: 0.04,
	selected: varAlpha(neutral['900Channel'], 0.08),
};

export const action = {
	light: { ...baseAction, active: neutral[600] },
};

export const basePalette = {
	action,
	common,
	divider: '#E5E7EB',
	error,
	grey,
	info,
	neutral,
	primary,
	secondary,
	success,
	warning,
};

export const lightPalette = {
	...basePalette,
	action: action.light,
	background: background.light,
	text: text.light,
};

export const colorSchemes: Partial<Record<'light', ColorSystemOptions>> = {
	light: {
		palette: lightPalette as unknown as ColorSystemOptions['palette'],
	},
};
