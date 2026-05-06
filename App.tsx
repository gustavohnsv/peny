import './global.css';
import 'react-native-gesture-handler';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator,
  BackHandler,
  Animated,
  View,
  useColorScheme as useNativeColorScheme,
  Appearance
} from 'react-native';
import AnimatedReanimated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';

import { useColorScheme } from 'nativewind';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';

import { useTransactions } from './src/hooks/useTransactions';
import { useUserProfile, UserProfile } from './src/hooks/useUserProfile';
import { usePreferences } from './src/hooks/usePreferences';
import i18n from './src/i18n';
import { AddScreen } from './src/screens/AddScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { WelcomeScreen } from './src/screens/WelcomeScreen';
import { getCurrencyByCode } from './src/constants/currencies';
import { useThemeColors } from './src/hooks/useThemeColors';
import { CustomDialog } from './src/components/CustomDialog';

import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { PreferencesProvider, usePreferencesContext } from './src/context/PreferencesContext';
import { DialogProvider } from './src/context/DialogContext';

type Screen = 'Add' | 'Dashboard';

const FadeView = ({ children, className }: { children: React.ReactNode, className: string }) => {
  return (
    <AnimatedReanimated.View 
      entering={FadeIn.duration(400)} 
      exiting={FadeOut.duration(300)}
      layout={LinearTransition}
      className={className}
      style={{ flex: 1 }}
    >
      {children}
    </AnimatedReanimated.View>
  );
};

export default function App() {
  return (
    <PreferencesProvider>
      <AppBoot />
    </PreferencesProvider>
  );
}

// Reads preferences first, then provides the correct theme to the entire tree.
function AppBoot() {
  const { preferences, loading: preferencesLoading } = usePreferencesContext();
  const [systemScheme, setSystemScheme] = useState(Appearance.getColorScheme());

  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      setSystemScheme(colorScheme);
    });
    return () => subscription.remove();
  }, []);

  // While AsyncStorage is being read we don't know the user's theme preference yet.
  // Use the device system color scheme so the background already matches the splash.
  const initialTheme = preferencesLoading
    ? (systemScheme === 'dark' ? 'dark' : 'light')
    : preferences.theme;

  return (
    <ThemeProvider initialTheme={initialTheme}>
      <DialogProvider>
        <AppShell preferencesLoading={preferencesLoading} />
        <CustomDialog />
      </DialogProvider>
    </ThemeProvider>
  );
}

// Knows the correct colors because it lives inside ThemeProvider.
function AppShell({ preferencesLoading }: { preferencesLoading: boolean }) {
  const { colors } = useThemeColors();

  // Show a solid background that matches the theme while preferences/data load.
  // This prevents any black flash and keeps the tone identical to the real UI.
  if (preferencesLoading) {
    return <View style={{ flex: 1, backgroundColor: colors.background }} />;
  }

  return <AppRoot />;
}

function AppRoot() {
  const { colors, isDark } = useThemeColors();
  const { loading: transactionsLoading, ...transactionProps } = useTransactions();
  const { loading: profileLoading, ...profileProps } = useUserProfile();
  const { preferences, loading: prefsLoading, ...preferenceActions } = usePreferencesContext();

  const isInitializing = transactionsLoading || profileLoading || prefsLoading;

  // Keep SystemUI background color in sync with theme colors
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background);
  }, [colors.background]);

  const onLayoutRootView = useCallback(async () => {
    if (!isInitializing) {
      await SplashScreen.hideAsync();
    }
  }, [isInitializing]);

  return (
    <GestureHandlerRootView 
      style={{ flex: 1, backgroundColor: colors.background }} 
      onLayout={onLayoutRootView}
    >
      <BottomSheetModalProvider>
        <SafeAreaProvider style={{ backgroundColor: colors.background }}>
          <StatusBar style={isDark ? 'light' : 'dark'} />
          <AppContent 
            isInitializing={isInitializing}
            colors={colors}
            isDark={isDark}
            transactionProps={transactionProps}
            profileProps={profileProps}
            preferences={preferences}
            preferenceActions={preferenceActions}
          />
        </SafeAreaProvider>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
}

function AppContent({ 
  isInitializing, 
  colors, 
  isDark,
  transactionProps,
  profileProps,
  preferences,
  preferenceActions
}: any) {
  const [stack, setStack] = useState<Screen[]>(['Add']);
  const activeScreen = stack[stack.length - 1];

  const { profile, saveProfile, clearProfile } = profileProps;
  const { 
    transactions, 
    categories, 
    addTransaction, 
    addCategory, 
    removeCategory,
    removeTransaction,
    clearTransactions,
    resetFinancialData,
    getChartData,
    getTotalExpenses,
    getTrendData,
    generateMockData,
    exportTransactions
  } = transactionProps;

  const { setLanguage, setCurrency, setTheme, resetPreferences } = preferenceActions;

  useEffect(() => {
    i18n.changeLanguage(preferences.language);
  }, [preferences.language]);

  useEffect(() => {
    const backAction = () => {
      if (stack.length > 1) {
        setStack(prev => prev.slice(0, prev.length - 1));
        return true; 
      }
      return false; 
    };
    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [stack]);

  const resetAllData = async () => {
    const financialDataReset = await resetFinancialData();
    const profileCleared = await clearProfile();
    await resetPreferences();
    setStack(['Add']);
    return financialDataReset && profileCleared;
  };

  const handleOnboardingComplete = async (profileData: Omit<UserProfile, 'joinedAt'>) => {
    const fullProfile: UserProfile = {
      ...profileData,
      joinedAt: new Date().toISOString(),
    };
    
    // DEVELOPER SEED DATA BACKDOOR
    // This section populates the app with mock data if the user enters specific dev names
    const isDevUser = 
      fullProfile.name === 'John Doe' || 
      fullProfile.username.toLowerCase() === '@johndoe';
    
    if (isDevUser) {
      await generateMockData();
    }
    // END DEVELOPER BACKDOOR

    const success = await saveProfile(fullProfile);
    if (success) {
      setStack(['Dashboard']);
    }
    return success;
  };

  if (isInitializing) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }} />
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {!profile && (
          <FadeView className="absolute w-full h-full">
            <WelcomeScreen onComplete={handleOnboardingComplete} />
          </FadeView>
        )}

        {profile && (
          <>
            {activeScreen === 'Add' && (
              <FadeView className="justify-center absolute w-full h-full">
                <AddScreen 
                  categories={categories}
                  userName={profile.name}
                  currency={preferences.currency}
                  currencyLocale={getCurrencyByCode(preferences.currency).locale}
                  onAddTransaction={addTransaction}
                  onAddCategory={addCategory}
                  onNavigateToDashboard={() => setStack(['Dashboard'])}
                />
              </FadeView>
            )}

            {activeScreen === 'Dashboard' && (
              <FadeView className="flex-1">
                <DashboardScreen 
                  onRemoveTransaction={transactionProps.removeTransaction}
                  onAddCategory={transactionProps.addCategory}
                  onRemoveCategory={transactionProps.removeCategory}
                  onClearTransactions={transactionProps.clearTransactions}
                  onResetAllData={resetAllData}
                  onGenerateMockData={transactionProps.generateMockData}
                  onExportData={() => transactionProps.exportTransactions(getCurrencyByCode(preferences.currency).symbol)}
                  onImportData={transactionProps.importTransactions}
                  onNavigateToAdd={() => setStack(prev => [...prev, 'Add'])}
                  transactions={transactionProps.transactions}
                  categories={transactionProps.categories}
                  userProfile={profile}
                  userName={profile.name}
                  language={preferences.language}
                  currency={preferences.currency}
                  theme={preferences.theme}
                  onChangeLanguage={setLanguage}
                  onChangeCurrency={setCurrency}
                  onChangeTheme={setTheme}
                  getChartData={transactionProps.getChartData}
                  getTotalExpenses={transactionProps.getTotalExpenses}
                  getTrendData={transactionProps.getTrendData}
                />
              </FadeView>
            )}
          </>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

