import React from 'react';
import { renderHook, act } from '@testing-library/react-native';
import { ThemeProvider, useTheme } from '../ThemeContext';
import { Appearance } from 'react-native';

jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  RN.Appearance.getColorScheme = jest.fn(() => 'light');
  RN.Appearance.addChangeListener = jest.fn(() => ({ remove: jest.fn() }));
  return RN;
});

describe('ThemeContext', () => {
  it('provides theme and isDark status', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ThemeProvider initialTheme="dark">{children}</ThemeProvider>
    );

    const { result } = renderHook(() => useTheme(), { wrapper });

    expect(result.current.theme).toBe('dark');
    expect(result.current.isDark).toBe(true);
  });

  it('handles system theme correctly', () => {
    (Appearance.getColorScheme as jest.Mock).mockReturnValue('dark');
    
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ThemeProvider initialTheme="system">{children}</ThemeProvider>
    );

    const { result } = renderHook(() => useTheme(), { wrapper });

    expect(result.current.theme).toBe('system');
    expect(result.current.isDark).toBe(true);
  });

  it('updates isDark when theme changes', async () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ThemeProvider initialTheme="light">{children}</ThemeProvider>
    );

    const { result } = renderHook(() => useTheme(), { wrapper });

    expect(result.current.isDark).toBe(false);

    await act(async () => {
      result.current.setTheme('dark');
    });

    expect(result.current.isDark).toBe(true);
  });
});
