import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme as useNativeColorScheme } from 'react-native';
import { useColorScheme as useNWColorScheme } from 'nativewind';
import { Theme } from '../i18n';

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ 
  initialTheme, 
  children 
}: { 
  initialTheme: Theme; 
  children: React.ReactNode 
}) {
  const [theme, setThemeState] = useState<Theme>(initialTheme);
  const systemColorScheme = useNativeColorScheme();
  const { setColorScheme } = useNWColorScheme();

  const isDark = theme === 'system' 
    ? systemColorScheme === 'dark' 
    : theme === 'dark';

  useEffect(() => {
    setThemeState(initialTheme);
  }, [initialTheme]);

  useEffect(() => {
    // Sync with NativeWind
    setColorScheme(theme === 'system' ? systemColorScheme || 'light' : theme);
  }, [theme, systemColorScheme, setColorScheme]);

  return (
    <ThemeContext.Provider value={{ theme, isDark, setTheme: setThemeState }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
