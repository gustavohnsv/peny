import React from 'react';
import { renderHook } from '@testing-library/react-native';
import { useThemeColors } from '../useThemeColors';
import { ThemeProvider } from '../../context/ThemeContext';

describe('useThemeColors', () => {
  it('returns light colors by default', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => 
      React.createElement(ThemeProvider, { initialTheme: 'light' as any, children });

    const { result } = renderHook(() => useThemeColors(), { wrapper });

    expect(result.current.isDark).toBe(false);
    expect(result.current.colors.background).toBe('#fafafa');
  });

  it('returns dark colors when theme is dark', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => 
      React.createElement(ThemeProvider, { initialTheme: 'dark' as any, children });

    const { result } = renderHook(() => useThemeColors(), { wrapper });

    expect(result.current.isDark).toBe(true);
    expect(result.current.colors.background).toBe('#121212');
  });
});
