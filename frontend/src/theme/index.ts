import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import { lightColors, darkColors } from './colors';

export const lightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: lightColors.primary,
    primaryContainer: lightColors.primaryLight,
    secondary: lightColors.secondary,
    secondaryContainer: lightColors.secondaryLight,
    tertiary: lightColors.accent,
    error: lightColors.error,
    errorContainer: '#FEE2E2',
    surface: lightColors.surface,
    surfaceVariant: lightColors.surfaceVariant,
    background: lightColors.background,
    onPrimary: '#FFFFFF',
    onSecondary: '#FFFFFF',
    onSurface: lightColors.text,
    onSurfaceVariant: lightColors.textSecondary,
    onBackground: lightColors.text,
    outline: lightColors.border,
    outlineVariant: lightColors.divider,
  },
  custom: lightColors,
};

export const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: darkColors.primary,
    primaryContainer: darkColors.primaryDark,
    secondary: darkColors.secondary,
    secondaryContainer: darkColors.secondaryDark,
    tertiary: darkColors.accent,
    error: darkColors.error,
    errorContainer: '#7F1D1D',
    surface: darkColors.surface,
    surfaceVariant: darkColors.surfaceVariant,
    background: darkColors.background,
    onPrimary: '#111827',
    onSecondary: '#111827',
    onSurface: darkColors.text,
    onSurfaceVariant: darkColors.textSecondary,
    onBackground: darkColors.text,
    outline: darkColors.border,
    outlineVariant: darkColors.divider,
  },
  custom: darkColors,
};

export type AppTheme = typeof lightTheme;


