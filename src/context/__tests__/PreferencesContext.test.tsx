import React from 'react';
import { renderHook } from '@testing-library/react-native';
import { PreferencesProvider, usePreferencesContext } from '../PreferencesContext';

jest.mock('../../hooks/usePreferences', () => ({
  usePreferences: () => ({
    preferences: {
      language: 'pt',
      currency: 'BRL',
      theme: 'system',
    },
    loading: false,
    setLanguage: jest.fn(),
    setCurrency: jest.fn(),
    setTheme: jest.fn(),
    resetPreferences: jest.fn(),
  }),
}));

describe('PreferencesContext', () => {
  it('provides preferences to children', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <PreferencesProvider>{children}</PreferencesProvider>
    );

    const { result } = renderHook(() => usePreferencesContext(), { wrapper });

    expect(result.current.preferences.language).toBe('pt');
    expect(result.current.preferences.currency).toBe('BRL');
  });

  it('throws error when used outside of provider', () => {
    const { result } = renderHook(() => {
      try {
        return usePreferencesContext();
      } catch (e) {
        return e;
      }
    });

    expect(result.current).toBeInstanceOf(Error);
  });
});
