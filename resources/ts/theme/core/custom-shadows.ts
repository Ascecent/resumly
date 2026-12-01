import { varAlpha } from '../styles/utils';
import {
	common,
	error,
	info,
	neutral,
	primary,
	secondary,
	success,
	warning,
} from './palette';

export interface CustomShadows {
	button?: string;
	card?: string;
	dialog?: string;
	dropdown?: string;
	error?: string;
	info?: string;
	panel?: string;
	primary?: string;
	secondary?: string;
	success?: string;
	warning?: string;
	z1?: string;
	z12?: string;
	z16?: string;
	z20?: string;
	z24?: string;
	z4?: string;
	z8?: string;
}

declare module '@mui/material/styles' {
	interface Theme {
		customShadows: CustomShadows;
	}
	interface ThemeOptions {
		customShadows?: CustomShadows;
	}
	interface ThemeVars {
		customShadows: CustomShadows;
	}
}

export const createShadowColor = (colorChannel: string) => {
	return `0 4px 12px 0 ${varAlpha(colorChannel, 0.2)}`;
};

export const customShadows = () => {
	const colorChannel = neutral['500Channel'];

	return {
		button: `0 1px 2px 0 ${varAlpha(colorChannel, 0.05)}`,
		/** Soft dual shadow used by MuiCard (elevation-1 style). */
		card: `0px 1px 1px ${varAlpha(common.blackChannel, 0.04)}, 0px 1px 4px ${varAlpha(common.blackChannel, 0.08)}`,
		dialog: `0 25px 50px -12px ${varAlpha(common.blackChannel, 0.25)}`,
		dropdown: `0 4px 6px -1px ${varAlpha(colorChannel, 0.1)}, 0 2px 4px -2px ${varAlpha(colorChannel, 0.1)}`,
		error: createShadowColor(error.mainChannel),
		info: createShadowColor(info.mainChannel),
		panel: `0 10px 15px -3px ${varAlpha(colorChannel, 0.1)}, 0 4px 6px -4px ${varAlpha(colorChannel, 0.1)}`,
		primary: createShadowColor(primary.mainChannel),
		secondary: createShadowColor(secondary.mainChannel),
		success: createShadowColor(success.mainChannel),
		warning: createShadowColor(warning.mainChannel),
		z1: `0 1px 2px 0 ${varAlpha(colorChannel, 0.05)}`,
		z12: `0 10px 15px -3px ${varAlpha(colorChannel, 0.1)}, 0 4px 6px -4px ${varAlpha(colorChannel, 0.1)}`,
		z16: `0 20px 25px -5px ${varAlpha(colorChannel, 0.1)}, 0 8px 10px -6px ${varAlpha(colorChannel, 0.1)}`,
		z20: `0 20px 25px -5px ${varAlpha(colorChannel, 0.12)}, 0 8px 10px -6px ${varAlpha(colorChannel, 0.12)}`,
		z24: `0 25px 50px -12px ${varAlpha(colorChannel, 0.25)}`,
		z4: `0 4px 6px -1px ${varAlpha(colorChannel, 0.1)}, 0 2px 4px -2px ${varAlpha(colorChannel, 0.1)}`,
		z8: `0 8px 10px -1px ${varAlpha(colorChannel, 0.1)}, 0 4px 6px -2px ${varAlpha(colorChannel, 0.1)}`,
	};
};
