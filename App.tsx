import './global.css';
import 'react-native-gesture-handler';

import React, { useState, useEffect, useRef } from 'react';
import { 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator,
  BackHandler,
  Animated,
  View
} from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';

import { useTransactions } from './src/hooks/useTransactions';
import { useUserProfile } from './src/hooks/useUserProfile';
import { usePreferences } from './src/hooks/usePreferences';
import i18n from './src/i18n';
import { AddScreen } from './src/screens/AddScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { WelcomeScreen } from './src/screens/WelcomeScreen';
import { getCurrencyByCode } from './src/constants/currencies';
import { useThemeColors } from './src/hooks/useThemeColors';

import { ThemeProvider, useTheme } from './src/context/ThemeContext';

type Screen = 'Add' | 'Dashboard';

const FadeView = ({ children, className }: { children: React.ReactNode, className: string }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={{ opacity: fadeAnim, flex: 1 }} className={className}>
      {children}
    </Animated.View>
  );
};

function AppContent() {
  const { 
    transactions, 
    categories, 
    loading, 
    addTransaction, 
    addCategory, 
    removeCategory,
    removeTransaction,
    clearTransactions,
    resetFinancialData,
    getChartData, 
    getTotalExpenses 
  } = useTransactions();
  const {
    profile,
    loading: profileLoading,
    saveProfile,
    clearProfile,
  } = useUserProfile();
  const {
    preferences,
    loading: preferencesLoading,
    setLanguage,
    setCurrency,
    setTheme,
    resetPreferences,
  } = usePreferences();

  const { colors, isDark, setTheme: setThemeContext } = useThemeColors();
  // We need to keep setThemeContext in sync with preferences.theme
  useEffect(() => {
    setThemeContext(preferences.theme);
  }, [preferences.theme, setThemeContext]);

  const [stack, setStack] = useState<Screen[]>(['Add']);
  const activeScreen = stack[stack.length - 1];

  useEffect(() => {
    i18n.changeLanguage(preferences.language);
  }, [preferences.language]);

  const resetAllData = async () => {
    const financialDataReset = await resetFinancialData();
    const profileCleared = await clearProfile();
    await resetPreferences();

    setStack(['Add']);

    return financialDataReset && profileCleared;
  };

  // Handle hardware back button
  useEffect(() => {
    const backAction = () => {
      if (stack.length > 1) {
        setStack(prev => prev.slice(0, prev.length - 1));
        return true; 
      }
      return false; 
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    return () => backHandler.remove();
  }, [stack]);

  if (loading || profileLoading || preferencesLoading) {
    return (
      <View style={{ backgroundColor: colors.background }} className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
        <BottomSheetModalProvider>
          <SafeAreaProvider>
            <SafeAreaView style={{ backgroundColor: colors.background }} className="flex-1 px-6 pt-4">
              <StatusBar style={isDark ? 'light' : 'dark'} />
              <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
              >
              {!profile && (
                <FadeView className="absolute w-full h-full">
                  <WelcomeScreen onComplete={saveProfile} />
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
                <FadeView className="absolute w-full h-full pt-8">
                  <DashboardScreen 
                    transactions={transactions}
                    categories={categories}
                    chartData={getChartData(isDark)}
                    totalExpenses={getTotalExpenses()}
                    userName={profile.name}
                    userProfile={profile}
                    onNavigateToAdd={() => setStack(prev => [...prev, 'Add'])}
                    onAddCategory={addCategory}
                    onRemoveCategory={removeCategory}
                    onRemoveTransaction={removeTransaction}
                    onClearTransactions={clearTransactions}
                    onResetAllData={resetAllData}
                    language={preferences.language}
                    currency={preferences.currency}
                    theme={preferences.theme}
                    onChangeLanguage={setLanguage}
                    onChangeCurrency={setCurrency}
                    onChangeTheme={setTheme}
                  />
                </FadeView>
              )}
                </>
              )}
              </KeyboardAvoidingView>
            </SafeAreaView>
          </SafeAreaProvider>
        </BottomSheetModalProvider>
      </GestureHandlerRootView>
  );
}

export default function App() {
  const { preferences, loading } = usePreferences();

  if (loading) {
    return (
      <View className="flex-1 bg-zinc-50 items-center justify-center">
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    );
  }

  return (
    <ThemeProvider initialTheme={preferences.theme}>
      <AppContent />
    </ThemeProvider>
  );
}
