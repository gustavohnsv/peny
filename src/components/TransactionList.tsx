import React from 'react';
import { FlatList, Text, View } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { Trash2 } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { languageLocales } from '../i18n';
import { useThemeColors } from '../hooks/useThemeColors';
import { Category, Transaction } from '../hooks/useTransactions';
import { formatCurrency, formatTime } from '../utils/formatters';

interface TransactionListProps {
  transactions: Transaction[];
  categories: Category[];
  onRemoveTransaction: (transactionId: string) => Promise<boolean>;
  currency: string;
  currencyLocale: string;
}

export function TransactionList({
  transactions,
  categories,
  onRemoveTransaction,
  currency,
  currencyLocale,
}: TransactionListProps) {
  const { t, i18n } = useTranslation();
  const { colors } = useThemeColors();
  const locale = languageLocales[(i18n.language as keyof typeof languageLocales) || 'pt'] || 'pt-BR';
  const getCategory = (id: string) => categories.find(category => category.id === id);

  const renderRightActions = () => (
    <View className="bg-red-500 w-20 items-center justify-center border-b border-red-600">
      <Trash2 color="#ffffff" size={22} />
      <Text className="text-white text-xs font-semibold mt-1">{t('delete')}</Text>
    </View>
  );

  const renderItem = ({ item }: { item: Transaction }) => {
    const category = getCategory(item.category);
    const dateStr = new Date(item.date).toLocaleDateString(locale, {
      day: '2-digit',
      month: 'short',
    });
    const timeStr = formatTime(item.date, locale);

    return (
      <Swipeable
        renderRightActions={renderRightActions}
        overshootRight={false}
        rightThreshold={48}
        onSwipeableOpen={() => onRemoveTransaction(item.id)}
      >
        <View 
          style={{ backgroundColor: colors.background, borderBottomColor: colors.border }}
          className="flex-row items-center justify-between py-4 border-b"
        >
          <View className="flex-row items-center flex-1 mr-3">
            <View
              className="w-10 h-10 rounded-full items-center justify-center mr-3"
              style={{ backgroundColor: `${category?.color || '#a1a1aa'}20` }}
            >
              <View
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: category?.color || '#a1a1aa' }}
              />
            </View>
            <View className="flex-1">
              <Text style={{ color: colors.text }} className="font-medium text-base">
                {category?.name || t('unknownCategory')}
              </Text>
              <Text style={{ color: colors.textMuted }} className="text-xs mt-1">
                {dateStr} - {timeStr}
              </Text>
            </View>
          </View>
          <Text style={{ color: colors.text }} className="font-semibold text-base">
            - {formatCurrency(item.price, currency, currencyLocale)}
          </Text>
        </View>
      </Swipeable>
    );
  };

  if (transactions.length === 0) {
    return (
      <View className="py-8 items-center">
        <Text style={{ color: colors.textMuted }}>{t('noTransactions')}</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 mt-4">
      <Text style={{ color: colors.textMuted }} className="font-medium mb-2">{t('recent')}</Text>
      <FlatList
        data={transactions}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
