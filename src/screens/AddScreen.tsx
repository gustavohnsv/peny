import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, Keyboard } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../hooks/useThemeColors';
import { CurrencyInput } from '../components/CurrencyInput';
import { CategorySelector } from '../components/CategorySelector';
import { AddCategoryModal, AddCategoryModalRef } from '../components/AddCategoryModal';
import { Category } from '../hooks/useTransactions';
import { getCurrencyByCode } from '../constants/currencies';

interface AddScreenProps {
  categories: Category[];
  userName?: string;
  currency: string;
  currencyLocale: string;
  onAddTransaction: (price: number, categoryId: string) => void;
  onAddCategory: (name: string, color: string) => Promise<string | null>;
  onNavigateToDashboard: () => void;
}

export function AddScreen({ 
  categories, 
  userName,
  currency,
  currencyLocale,
  onAddTransaction, 
  onAddCategory, 
  onNavigateToDashboard 
}: AddScreenProps) {
  const [price, setPrice] = useState<number>(0);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const { colors, t } = { ...useThemeColors(), ...useTranslation() };
  
  const addCategoryModalRef = useRef<AddCategoryModalRef>(null);

  const handleSave = () => {
    if (price <= 0) {
      alert(t('addValidAmount'));
      return;
    }

    if (!selectedCategoryId) {
      alert(t('selectCategoryWarning'));
      return;
    }

    onAddTransaction(price, selectedCategoryId);
    
    setPrice(0);
    setSelectedCategoryId(null);
    Keyboard.dismiss();
    onNavigateToDashboard();
  };

  const handleNewCategory = async (name: string, color: string) => {
    const newId = await onAddCategory(name, color);
    if (newId) setSelectedCategoryId(newId);
  };

  return (
    <View className="flex-1 justify-center relative w-full h-full px-6 pt-4">
      {userName && (
        <View className="absolute top-8 left-0 right-0 items-center">
          <Text style={{ color: colors.text }} className="text-xl font-semibold text-center">
            {t('backWelcome', { name: userName })}
          </Text>
        </View>
      )}

      <View className="items-center w-full">
        {/* Header Input */}
        <View className="mb-12 items-center">
          <Text style={{ color: colors.textSecondary }} className="font-semibold mb-8 text-3xl text-center">
            {t('addExpenseQuestion')}
          </Text>
          <CurrencyInput 
            value={price}
            onChangeValue={setPrice}
            autoFocus={false}
            size="hero"
            currencySymbol={getCurrencyByCode(currency).symbol}
            locale={currencyLocale}
          />
        </View>

        {/* Categories */}
        <View className="w-full pl-2">
          <CategorySelector
            categories={categories}
            selectedCategoryId={selectedCategoryId}
            onSelectCategory={setSelectedCategoryId}
            onOpenAddModal={() => addCategoryModalRef.current?.present()}
          />
        </View>
      </View>

      {/* Action Button */}
      <TouchableOpacity 
        onPress={handleSave}
        style={{ 
          backgroundColor: price > 0 && selectedCategoryId ? colors.primary : colors.surfaceSecondary 
        }}
        className="py-5 rounded-2xl items-center mt-12"
        activeOpacity={0.8}
        disabled={price <= 0 || !selectedCategoryId}
      >
        <Text 
          style={{ color: price > 0 && selectedCategoryId ? '#ffffff' : colors.textMuted }}
          className="font-semibold text-xl"
        >
          {t('save')}
        </Text>
      </TouchableOpacity>

      {/* View Expenses Link */}
      <TouchableOpacity 
        onPress={onNavigateToDashboard}
        className="absolute bottom-12 self-center items-center p-2"
      >
        <Text style={{ color: colors.textMuted }} className="font-medium text-base underline">
          {t('viewExpenses')}
        </Text>
      </TouchableOpacity>

      <AddCategoryModal
        ref={addCategoryModalRef}
        onSave={handleNewCategory}
      />
    </View>
  );
}
