import React, { useState, useRef, useMemo } from 'react';
import { Alert, View, Text, TouchableOpacity, Modal } from 'react-native';
import { BarChart3, Menu, PieChart, Plus, Settings, Tag, Trash2, XCircle } from 'lucide-react-native';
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
    }, 180);
  };

  const handleRemoveCategoryClick = () => {
    setIsMenuVisible(false);

    setTimeout(() => {
      removeCategoryModalRef.current?.present();
    }, 180);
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

  const handleSettingsClick = () => {
    setIsMenuVisible(false);

    setTimeout(() => {
      settingsModalRef.current?.present();
    }, 180);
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
          paddingHorizontal: 10,
          paddingVertical: 4,
          borderRadius: 10
        }}
      >
        <Text style={{ 
          color: isSelected ? '#ffffff' : colors.textMuted,
          fontWeight: isSelected ? '600' : '500',
          fontSize: 11
        }}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View className="flex-1 absolute w-full h-full pt-8">
      <View className="flex-row items-center justify-between mb-8">
        <TouchableOpacity 
          className="flex-1" 
          activeOpacity={1}
          onLongPress={async () => {
            const success = await onGenerateMockData();
            if (success) {
              Alert.alert('Mock Data', '20 transações aleatórias foram geradas com sucesso!');
            }
          }}
        >
          <Text style={{ color: colors.text }} className="text-2xl font-bold">{t('summary')}</Text>
        </TouchableOpacity>
        
        <View className="flex-row bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl" style={{ backgroundColor: colors.surfaceSecondary }}>
          <FilterButton type="day" label={t('filterDay')} />
          <FilterButton type="month" label={t('filterMonth')} />
          <FilterButton type="all" label={t('filterTotal')} />
        </View>

        <View className="flex-1 flex-row justify-end items-center">
          <TouchableOpacity
            onPress={() => setChartType(prev => prev === 'donut' ? 'bar' : 'donut')}
            style={{ backgroundColor: colors.surfaceSecondary }}
            className="p-2 rounded-full mr-2"
          >
            {chartType === 'donut' ? (
              <BarChart3 color={colors.primary} size={20} />
            ) : (
              <PieChart color={colors.primary} size={20} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setIsMenuVisible(true)}
            style={{ backgroundColor: colors.surfaceSecondary }}
            className="p-2 rounded-full"
          >
            <Menu color={colors.primary} size={20} />
          </TouchableOpacity>
        </View>
      </View>

      {chartType === 'bar' && (
        <BalanceCard 
          total={totalExpenses} 
          currency={currency} 
          currencyLocale={getCurrencyByCode(currency).locale} 
        />
      )}

      {/* Chart View */}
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

      {/* List View */}
      <TransactionList 
        transactions={transactions} 
        categories={categories} 
        onRemoveTransaction={onRemoveTransaction}
        currency={currency}
        currencyLocale={getCurrencyByCode(currency).locale}
      />

      {/* Dropdown Menu Modal */}
      <Modal
        visible={isMenuVisible}
        transparent
        animationType="fade"
      >
        <TouchableOpacity
          className="flex-1 bg-black/40"
          activeOpacity={1}
          onPress={() => setIsMenuVisible(false)}
        >
          <View 
            style={{ backgroundColor: colors.surface, borderColor: colors.border }}
            className="absolute top-20 right-6 rounded-2xl shadow-lg border overflow-hidden w-56"
          >
            <TouchableOpacity
              style={{ borderBottomColor: colors.border }}
              className="flex-row items-center px-4 py-4 border-b"
              onPress={handleSettingsClick}
            >
              <Settings color={colors.primary} size={20} className="mr-3" />
              <Text style={{ color: colors.text }} className="font-medium ml-2">{t('settings')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{ borderBottomColor: colors.border }}
              className="flex-row items-center px-4 py-4 border-b"
              onPress={handleAddExpenseClick}
            >
              <Plus color={colors.primary} size={20} className="mr-3" />
              <Text style={{ color: colors.text }} className="font-medium ml-2">{t('addExpense')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{ borderBottomColor: colors.border }}
              className="flex-row items-center px-4 py-4 border-b"
              onPress={handleAddCategoryClick}
            >
              <Tag color={colors.primary} size={20} className="mr-3" />
              <Text style={{ color: colors.text }} className="font-medium ml-2">{t('addCategory')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{ borderBottomColor: colors.border }}
              className="flex-row items-center px-4 py-4 border-b"
              onPress={handleRemoveCategoryClick}
            >
              <Trash2 color="#ef4444" size={20} className="mr-3" />
              <Text style={{ color: colors.text }} className="font-medium ml-2">{t('removeCategory')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-row items-center px-4 py-4"
              onPress={handleClearTransactionsClick}
            >
              <XCircle color="#ef4444" size={20} className="mr-3" />
              <Text style={{ color: colors.text }} className="font-medium ml-2">{t('clearExpenses')}</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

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
