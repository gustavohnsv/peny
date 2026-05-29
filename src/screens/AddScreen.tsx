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
  onAddTransaction: (price: number, categoryId: string, paymentMethod?: 'credit' | 'debit' | 'pix') => void;
  onAddCategory: (name: string, color: string, icon?: string) => Promise<string | null>;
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
  const [paymentMethod, setPaymentMethod] = useState<'credit' | 'debit' | 'pix'>('credit');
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

    onAddTransaction(price, selectedCategoryId, paymentMethod);
    
    setPrice(0);
    setSelectedCategoryId(null);
    Keyboard.dismiss();
    onNavigateToDashboard();
  };

  const handleNewCategory = async (name: string, color: string, icon?: string) => {
    const newId = await onAddCategory(name, color, icon);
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
        <View className="mb-12 items-center">
          <Text style={{ color: colors.textSecondary }} className="font-semibold mb-8 text-3xl text-center">
            {t('addExpenseQuestion')}
          </Text>
          <View className="flex-row items-center justify-center">
            <CurrencyInput 
              value={price}
              onChangeValue={setPrice}
              autoFocus={false}
              size="hero"
              currencySymbol={getCurrencyByCode(currency).symbol}
              locale={currencyLocale}
            />
            <TouchableOpacity 
              onPress={() => {
                const methods = ['credit', 'debit', 'pix'] as const;
                const nextIdx = (methods.indexOf(paymentMethod) + 1) % methods.length;
                setPaymentMethod(methods[nextIdx]);
              }}
              activeOpacity={0.7}
              style={{
                backgroundColor: colors.surfaceSecondary,
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 8,
                marginLeft: 12,
              }}
            >
              <Text 
                style={{ 
                  color: colors.primary, 
                  fontSize: 10, 
                  fontWeight: '700',
                  letterSpacing: 0.5
                }}
                className="uppercase"
              >
                {t(paymentMethod)}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View className="w-full pl-2">
          <CategorySelector
            categories={categories}
            selectedCategoryId={selectedCategoryId}
            onSelectCategory={setSelectedCategoryId}
            onOpenAddModal={() => addCategoryModalRef.current?.present()}
          />
        </View>
      </View>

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
