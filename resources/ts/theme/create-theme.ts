import { esES as coreEsES } from '@mui/material/locale';
import { createTheme as muiCreateTheme } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';

import { components } from './core/components';
import { customShadows } from './core/custom-shadows';
import { colorSchemes } from './core/palette';
import { shadows } from './core/shadows';
import { typography } from './core/typography';

export const createTheme = (): Theme => {
	const initialTheme = {
		breakpoints: {
			values: {
				lg: 1200,
				md: 900,
				sm: 600,
				xl: 1440,
				xs: 0,
			},
		},
		colorSchemes,
		components,
		cssVariables: {
			colorSchemeSelector: 'data',
			// Keep the default `mui` prefix. An empty prefix emits `--spacing`
			// and collides with Tailwind v4's spacing multiplier (`mt-2` etc.).
			cssVarPrefix: 'mui',
		},
		customShadows: customShadows(),
		defaultColorScheme: 'light' as const,
		shadows: shadows(),
		shape: { borderRadius: 8 },
		typography,
	};

	return muiCreateTheme(initialTheme, coreEsES);
};
