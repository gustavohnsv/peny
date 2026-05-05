import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Language } from '../i18n';

const PREFERENCES_KEY = '@peny_preferences';

export type ThemePreference = 'light' | 'dark' | 'system';

interface Preferences {
  language: Language;
  currency: string;
  theme: ThemePreference;
}

const DEFAULT_PREFERENCES: Preferences = {
  language: 'pt',
  currency: 'BRL',
  theme: 'system',
};

export function usePreferences() {
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const storedPreferences = await AsyncStorage.getItem(PREFERENCES_KEY);

      if (storedPreferences) {
        setPreferences({
          ...DEFAULT_PREFERENCES,
          ...JSON.parse(storedPreferences),
        });
      }
    } catch (e) {
      console.error('Failed to load preferences', e);
    } finally {
      setLoading(false);
    }
  };

  const savePreferences = async (newPreferences: Preferences) => {
    setPreferences(newPreferences);
    await AsyncStorage.setItem(PREFERENCES_KEY, JSON.stringify(newPreferences));
  };

  const setLanguage = async (language: Language) => {
    await savePreferences({
      ...preferences,
      language,
    });
  };

  const setCurrency = async (currency: string) => {
    await savePreferences({
      ...preferences,
      currency,
    });
  };

  const setTheme = async (theme: ThemePreference) => {
    await savePreferences({
      ...preferences,
      theme,
    });
  };

  const resetPreferences = async () => {
    setPreferences(DEFAULT_PREFERENCES);
    await AsyncStorage.removeItem(PREFERENCES_KEY);
  };

  return {
    preferences,
    loading,
    setLanguage,
    setCurrency,
    setTheme,
    resetPreferences,
  };
}
