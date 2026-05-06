import { useTheme } from '../context/ThemeContext';

export const CATEGORY_PALETTE = [
  '#059669', // emerald-600
  '#10b981', // emerald-500
  '#34d399', // emerald-400
  '#16a34a', // green-600
  '#22c55e', // green-500
  '#4ade80', // green-400
  '#14b8a6', // teal-500
  '#2dd4bf', // teal-400
];

export const COLORS = {
  primary: {
    light: '#10b981',
    dark: '#34d399',
  },
  background: {
    light: '#fafafa',
    dark: '#121212',
  },
  surface: {
    light: '#ffffff',
    dark: '#1e1e1e',
  },
  surfaceSecondary: {
    light: '#f4f4f5',
    dark: '#2c2c2c',
  },
  text: {
    light: '#09090b',
    dark: '#fafafa',
  },
  textSecondary: {
    light: '#3f3f46',
    dark: '#d4d4d8',
  },
  textMuted: {
    light: '#a1a1aa',
    dark: '#71717a',
  },
  border: {
    light: '#e4e4e7',
    dark: '#27272a',
  },
  chartOthers: {
    light: '#a1a1aa',
    dark: '#52525b',
  },
  destructive: {
    light: '#ef4444',
    dark: '#f87171',
  },
};

export function useThemeColors() {
  const { isDark, theme, setTheme } = useTheme();

  const colors = {
    primary: isDark ? COLORS.primary.dark : COLORS.primary.light,
    background: isDark ? COLORS.background.dark : COLORS.background.light,
    surface: isDark ? COLORS.surface.dark : COLORS.surface.light,
    surfaceSecondary: isDark ? COLORS.surfaceSecondary.dark : COLORS.surfaceSecondary.light,
    text: isDark ? COLORS.text.dark : COLORS.text.light,
    textSecondary: isDark ? COLORS.textSecondary.dark : COLORS.textSecondary.light,
    textMuted: isDark ? COLORS.textMuted.dark : COLORS.textMuted.light,
    border: isDark ? COLORS.border.dark : COLORS.border.light,
    chartOthers: isDark ? COLORS.chartOthers.dark : COLORS.chartOthers.light,
    destructive: isDark ? COLORS.destructive.dark : COLORS.destructive.light,
  };

  return {
    colors,
    isDark,
    theme,
    setTheme,
    colorScheme: isDark ? 'dark' : 'light',
  };
}
