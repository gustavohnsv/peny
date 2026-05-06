import React, { useState, useRef, useMemo, memo } from 'react';
import { Alert, View, Text, TouchableOpacity, Modal, Pressable } from 'react-native';
import Animated, { FadeIn, FadeOut, FadeInUp, FadeInDown, SlideInRight, ZoomIn, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { BarChart3, Menu, PieChart, Plus, Settings, Tag, Trash2, XCircle, Download } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../hooks/useThemeColors';
import { DonutChart } from '../components/DonutChart';
import { TrendChart } from '../components/TrendChart';
import { TransactionList } from '../components/TransactionList';
import { AddCategoryModal, AddCategoryModalRef } from '../components/AddCategoryModal';
import { RemoveCategoryModal, RemoveCategoryModalRef } from '../components/RemoveCategoryModal';
import { SettingsModal, SettingsModalRef } from '../components/SettingsModal';
import { BalanceCard } from '../components/BalanceCard';
import { Language } from '../i18n';
import { Transaction, Category, ChartFilter } from '../hooks/useTransactions';
import { UserProfile } from '../hooks/useUserProfile';
import { getCurrencyByCode } from '../constants/currencies';

interface DashboardScreenProps {
  transactions: Transaction[];
  categories: Category[];
  getTotalExpenses: (filter: ChartFilter) => number;
  getChartData: (isDark: boolean, filter: ChartFilter) => any[];
  getTrendData: (filter: ChartFilter) => any[];
  userName?: string;
  userProfile: UserProfile;
  onNavigateToAdd: () => void;
  onAddCategory: (name: string, color: string) => Promise<string | null>;
  onRemoveCategory: (categoryId: string) => Promise<boolean>;
  onRemoveTransaction: (transactionId: string) => Promise<boolean>;
  onClearTransactions: () => Promise<boolean>;
  onResetAllData: () => Promise<boolean>;
  onGenerateMockData: () => Promise<boolean>;
  onExportData: () => Promise<{ success: boolean; error?: string }>;
  language: Language;
  currency: string;
  theme: 'light' | 'dark' | 'system';
  onChangeLanguage: (language: Language) => Promise<void>;
  onChangeCurrency: (currency: string) => Promise<void>;
  onChangeTheme: (theme: 'light' | 'dark' | 'system') => Promise<void>;
}

export function DashboardScreen({
  transactions,
  categories,
  getTotalExpenses,
  getChartData,
  getTrendData,
  userProfile,
  onNavigateToAdd,
  onAddCategory,
  onRemoveCategory,
  onRemoveTransaction,
  onClearTransactions,
  onResetAllData,
  onGenerateMockData,
  onExportData,
  language,
  currency,
  theme,
  onChangeLanguage,
  onChangeCurrency,
  onChangeTheme
}: DashboardScreenProps) {
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [chartFilter, setChartFilter] = useState<ChartFilter>('day');
  const [chartType, setChartType] = useState<'donut' | 'bar'>('donut');
  const { colors, isDark } = useThemeColors();
  const { t } = useTranslation();

  const addCategoryModalRef = useRef<AddCategoryModalRef>(null);
  const removeCategoryModalRef = useRef<RemoveCategoryModalRef>(null);
  const settingsModalRef = useRef<SettingsModalRef>(null);

  const handleAddExpenseClick = () => {
    setIsMenuVisible(false);
    onNavigateToAdd();
  };

  const handleAddCategoryClick = () => {
    setIsMenuVisible(false);

    setTimeout(() => {
      addCategoryModalRef.current?.present();
    }, 0);
  };

  const handleRemoveCategoryClick = () => {
    setIsMenuVisible(false);

    setTimeout(() => {
      removeCategoryModalRef.current?.present();
    }, 0);
  };

  const handleClearTransactionsClick = () => {
    setIsMenuVisible(false);

    Alert.alert(
      t('clearExpensesConfirmTitle'),
      t('clearExpensesConfirmBody'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('delete'),
          style: 'destructive',
          onPress: async () => {
            await onClearTransactions();
          },
        },
      ]
    );
  };
  
  const handleExportClick = async () => {
    setIsMenuVisible(false);
    const result = await onExportData();
    if (!result.success && result.error === 'noTransactions') {
      Alert.alert(t('appName'), t('noTransactions'));
    }
  };
  
  const handleSettingsClick = () => {
    setIsMenuVisible(false);
    // Reduced timeout for instant feeling
    setTimeout(() => {
      settingsModalRef.current?.present();
    }, 0);
  };

  const handleNewCategory = async (name: string, color: string) => {
    await onAddCategory(name, color);
    addCategoryModalRef.current?.dismiss();
  };

  const chartData = useMemo(() => getChartData(isDark, chartFilter), [getChartData, isDark, chartFilter]);
  const trendData = useMemo(() => getTrendData(chartFilter), [getTrendData, chartFilter]);
  const totalExpenses = useMemo(() => getTotalExpenses(chartFilter), [getTotalExpenses, chartFilter]);

  const FilterButton = ({ type, label }: { type: ChartFilter, label: string }) => {
    const isSelected = chartFilter === type;
    return (
      <TouchableOpacity
        onPress={() => setChartFilter(type)}
        style={{ 
          backgroundColor: isSelected ? colors.primary : 'transparent',
          paddingHorizontal: 14,
          paddingVertical: 8,
          borderRadius: 16
        }}
      >
        <Text style={{ 
          color: isSelected ? '#ffffff' : colors.textMuted,
          fontWeight: isSelected ? '700' : '600',
          fontSize: 13
        }}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View className="flex-1 absolute w-full h-full pt-8 px-4">
      <View className="flex-row items-center justify-between mb-8">
        <View className="flex-1">
          <TouchableOpacity 
            activeOpacity={1}
            onLongPress={async () => {
              const success = await onGenerateMockData();
              if (success) {
                Alert.alert('Mock Data', '20 transações aleatórias foram geradas com sucesso!');
              }
            }}
            className="flex-row p-1 rounded-3xl self-start" 
            style={{ backgroundColor: colors.surfaceSecondary }}
          >
            <FilterButton type="day" label={t('filterDay')} />
            <FilterButton type="month" label={t('filterMonth')} />
            <FilterButton type="all" label={t('filterTotal')} />
          </TouchableOpacity>
        </View>

        <View className="flex-1 flex-row justify-end items-center">
          <TouchableOpacity
            onPress={() => setChartType(prev => prev === 'donut' ? 'bar' : 'donut')}
            style={{ backgroundColor: colors.surfaceSecondary }}
            className="p-3 rounded-full mr-3"
          >
            {chartType === 'donut' ? (
              <BarChart3 color={colors.primary} size={24} />
            ) : (
              <PieChart color={colors.primary} size={24} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setIsMenuVisible(true)}
            style={{ backgroundColor: colors.surfaceSecondary }}
            className="p-3 rounded-full"
          >
            <Menu color={colors.primary} size={24} />
          </TouchableOpacity>
        </View>
      </View>

      {chartType === 'bar' && (
        <Animated.View entering={FadeInDown.delay(100).duration(500)}>
          <BalanceCard 
            total={totalExpenses} 
            currency={currency} 
            currencyLocale={getCurrencyByCode(currency).locale} 
          />
        </Animated.View>
      )}

      {/* Chart View */}
      <Animated.View 
        key={`chart-${chartType}-${chartFilter}`}
        entering={FadeIn.duration(600)}
        className="mb-4"
      >
        {chartType === 'donut' ? (
          <DonutChart 
            data={chartData} 
            total={totalExpenses} 
            currency={currency}
            currencyLocale={getCurrencyByCode(currency).locale}
          />
        ) : (
          <TrendChart 
            data={trendData}
            filter={chartFilter}
            currency={currency}
            currencyLocale={getCurrencyByCode(currency).locale}
          />
        )}
      </Animated.View>

      {/* List View */}
      <Animated.View 
        entering={FadeInUp.delay(300).duration(600)} 
        className="flex-1"
      >
        <TransactionList 
          transactions={transactions} 
          categories={categories} 
          onRemoveTransaction={onRemoveTransaction}
          currency={currency}
          currencyLocale={getCurrencyByCode(currency).locale}
        />
      </Animated.View>

      {/* Custom Reanimated Menu */}
      {isMenuVisible && (
        <View className="absolute inset-0 z-50">
          <Pressable 
            className="absolute inset-0 bg-black/50"
            onPress={() => setIsMenuVisible(false)}
          >
            <Animated.View 
              entering={ZoomIn.duration(150)}
              exiting={FadeOut.duration(150)}
              className="absolute inset-0"
            />
          </Pressable>
          
          <Animated.View 
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(150)}
            style={{ 
              backgroundColor: colors.surface, 
              borderColor: colors.border,
              top: 75,
              right: 16
            }}
            className="absolute rounded-2xl shadow-2xl border overflow-hidden w-56"
          >
            <TouchableOpacity
              style={{ borderBottomColor: colors.border }}
              className="flex-row items-center px-4 py-3.5 border-b"
              onPress={handleSettingsClick}
            >
              <View className="w-8 items-center">
                <Settings color={colors.textSecondary} size={18} />
              </View>
              <Text style={{ color: colors.text }} className="font-medium ml-1 text-[15px]">{t('settings')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{ borderBottomColor: colors.border }}
              className="flex-row items-center px-4 py-3.5 border-b"
              onPress={handleAddExpenseClick}
            >
              <View className="w-8 items-center">
                <Plus color={colors.textSecondary} size={18} />
              </View>
              <Text style={{ color: colors.text }} className="font-medium ml-1 text-[15px]">{t('addExpense')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{ borderBottomColor: colors.border }}
              className="flex-row items-center px-4 py-3.5 border-b"
              onPress={handleAddCategoryClick}
            >
              <View className="w-8 items-center">
                <Tag color={colors.textSecondary} size={18} />
              </View>
              <Text style={{ color: colors.text }} className="font-medium ml-1 text-[15px]">{t('addCategory')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{ borderBottomColor: colors.border }}
              className="flex-row items-center px-4 py-3.5 border-b"
              onPress={handleRemoveCategoryClick}
            >
              <View className="w-8 items-center">
                <Trash2 color={colors.textSecondary} size={18} />
              </View>
              <Text style={{ color: colors.text }} className="font-medium ml-1 text-[15px]">{t('removeCategory')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{ borderBottomColor: colors.border }}
              className="flex-row items-center px-4 py-3.5 border-b"
              onPress={handleExportClick}
            >
              <View className="w-8 items-center">
                <Download color={colors.textSecondary} size={18} />
              </View>
              <Text style={{ color: colors.text }} className="font-medium ml-1 text-[15px]">{t('exportData')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-row items-center px-4 py-3.5"
              onPress={handleClearTransactionsClick}
            >
              <View className="w-8 items-center">
                <XCircle color={colors.textSecondary} size={18} />
              </View>
              <Text style={{ color: colors.text }} className="font-medium ml-1 text-[15px]">{t('clearExpenses')}</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      )}

      {/* Category Modal */}
      <AddCategoryModal
        ref={addCategoryModalRef}
        onSave={handleNewCategory}
      />

      <RemoveCategoryModal
        ref={removeCategoryModalRef}
        categories={categories}
        transactions={transactions}
        onRemoveCategory={onRemoveCategory}
      />

      <SettingsModal
        ref={settingsModalRef}
        profile={userProfile}
        language={language}
        currency={currency}
        theme={theme}
        onChangeLanguage={onChangeLanguage}
        onChangeCurrency={onChangeCurrency}
        onChangeTheme={onChangeTheme}
        onResetAllData={onResetAllData}
      />
    </View>
  );
}
