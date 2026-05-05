import React, { useState, useRef } from 'react';
import { Alert, View, Text, TouchableOpacity, Modal } from 'react-native';
import { Menu, Plus, Settings, Tag, Trash2, XCircle } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../hooks/useThemeColors';
import { DonutChart } from '../components/DonutChart';
import { TransactionList } from '../components/TransactionList';
import { AddCategoryModal, AddCategoryModalRef } from '../components/AddCategoryModal';
import { RemoveCategoryModal, RemoveCategoryModalRef } from '../components/RemoveCategoryModal';
import { SettingsModal, SettingsModalRef } from '../components/SettingsModal';
import { BalanceCard } from '../components/BalanceCard';
import { Language } from '../i18n';
import { Transaction, Category } from '../hooks/useTransactions';
import { UserProfile } from '../hooks/useUserProfile';
import { getCurrencyByCode } from '../constants/currencies';

interface DashboardScreenProps {
  transactions: Transaction[];
  categories: Category[];
  chartData: any[];
  totalExpenses: number;
  userName?: string;
  userProfile: UserProfile;
  onNavigateToAdd: () => void;
  onAddCategory: (name: string, color: string) => Promise<string | null>;
  onRemoveCategory: (categoryId: string) => Promise<boolean>;
  onRemoveTransaction: (transactionId: string) => Promise<boolean>;
  onClearTransactions: () => Promise<boolean>;
  onResetAllData: () => Promise<boolean>;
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
  chartData,
  totalExpenses,
  userProfile,
  onNavigateToAdd,
  onAddCategory,
  onRemoveCategory,
  onRemoveTransaction,
  onClearTransactions,
  onResetAllData,
  language,
  currency,
  theme,
  onChangeLanguage,
  onChangeCurrency,
  onChangeTheme
}: DashboardScreenProps) {
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const { colors } = useThemeColors();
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

  return (
    <View className="flex-1 absolute w-full h-full pt-8">
      <View className="flex-row justify-between items-center mb-2">
        <View className="flex-1 mr-4">
          <Text style={{ color: colors.text }} className="text-xl font-bold">{t('summary')}</Text>
        </View>
        <TouchableOpacity
          onPress={() => setIsMenuVisible(true)}
          style={{ backgroundColor: colors.surfaceSecondary }}
          className="p-2 rounded-full"
        >
          <Menu color={colors.primary} size={20} />
        </TouchableOpacity>
      </View>

      <BalanceCard 
        total={totalExpenses} 
        currency={currency} 
        currencyLocale={getCurrencyByCode(currency).locale} 
      />

      {/* Chart View */}
      <DonutChart 
        data={chartData} 
        total={totalExpenses} 
        currency={currency}
        currencyLocale={getCurrencyByCode(currency).locale}
      />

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
