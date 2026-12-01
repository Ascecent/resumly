export const stylesMode = {
	dark: '[data-mui-color-scheme="dark"] &',
	light: '[data-mui-color-scheme="light"] &',
};

export const mediaQueries = {
	upLg: '@media (min-width:1200px)',
	upMd: '@media (min-width:900px)',
	upSm: '@media (min-width:600px)',
	upXl: '@media (min-width:1440px)',
	upXs: '@media (min-width:0px)',
};

export const createPaletteChannel = (hexPalette: Record<string, string>) => {
	const channelPalette: Record<string, string> = {};

	Object.entries(hexPalette).forEach(([key, value]) => {
		channelPalette[`${key}Channel`] = hexToRgbChannel(value);
	});

	return { ...hexPalette, ...channelPalette };
};

export const hexToRgbChannel = (hex: string) => {
	if (!/^#[0-9A-F]{6}$/i.test(hex)) {
		throw new Error(`Invalid hex color: ${hex}`);
	}

	const r = parseInt(hex.substring(1, 3), 16);
	const g = parseInt(hex.substring(3, 5), 16);
	const b = parseInt(hex.substring(5, 7), 16);

	return `${r} ${g} ${b}`;
};

export const pxToRem = (value: number): string => {
	return `${value / 16}rem`;
};

export const remToPx = (value: string): number => {
	return Math.round(parseFloat(value) * 16);
};

export const responsiveFontSizes = ({
	lg,
	md,
	sm,
}: {
	lg: number;
	md: number;
	sm: number;
}) => {
	return {
		[mediaQueries.upLg]: { fontSize: pxToRem(lg) },
		[mediaQueries.upMd]: { fontSize: pxToRem(md) },
		[mediaQueries.upSm]: { fontSize: pxToRem(sm) },
	};
};

export const setFont = (fontName: string) => {
	return `"${fontName}", sans-serif`;
};

export const varAlpha = (color: string, opacity = 1) => {
	const unsupported =
		color.startsWith('#') ||
		color.startsWith('rgb') ||
		color.startsWith('rgba') ||
		(!color.includes('var') && color.includes('Channel'));

	if (unsupported) {
		throw new Error(
			`[Alpha]: Unsupported color format "${color}".
			Supported formats are:
			- RGB channels: "0 184 217".
			- CSS variables with "Channel" prefix: "var(--mui-palette-common-blackChannel, #000000)".
			Unsupported formats are:
			- Hex: "#00B8D9".
			- RGB: "rgb(0, 184, 217)".
			- RGBA: "rgba(0, 184, 217, 1)".
			`,
		);
	}

	return `rgba(${color} / ${opacity})`;
};
