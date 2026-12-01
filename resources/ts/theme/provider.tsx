import { CssBaseline } from '@mui/material';
import { StyledEngineProvider, ThemeProvider } from '@mui/material/styles';
import type {} from '@mui/material/themeCssVarsAugmentation';

import { createTheme } from './create-theme';

interface MUIThemeProviderProps {
	children: React.ReactNode;
}

const theme = createTheme();

export const MUIThemeProvider = ({ children }: MUIThemeProviderProps) => {
	return (
		<StyledEngineProvider injectFirst>
			<ThemeProvider theme={theme}>
				<CssBaseline />
				{children}
			</ThemeProvider>
		</StyledEngineProvider>
	);
};
