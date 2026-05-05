import React, { createContext, useContext, ReactNode } from 'react';
import { usePreferences, ThemePreference } from '../hooks/usePreferences';
import { Language } from '../i18n';

interface PreferencesContextType {
  preferences: {
    language: Language;
    currency: string;
    theme: ThemePreference;
  };
  loading: boolean;
  setLanguage: (language: Language) => Promise<void>;
  setCurrency: (currency: string) => Promise<void>;
  setTheme: (theme: ThemePreference) => Promise<void>;
  resetPreferences: () => Promise<void>;
}

const PreferencesContext = createContext<PreferencesContextType | undefined>(undefined);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const preferencesState = usePreferences();

  return (
    <PreferencesContext.Provider value={preferencesState}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferencesContext() {
  const context = useContext(PreferencesContext);
  if (context === undefined) {
    throw new Error('usePreferencesContext must be used within a PreferencesProvider');
  }
  return context;
}
