import React, { useMemo, memo } from 'react';
import { SectionList, Text, View } from 'react-native';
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

const TransactionItem = memo(({ 
  item, 
  category, 
  colors, 
  t, 
  timeStr, 
  currency, 
  currencyLocale, 
  onRemoveTransaction 
}: any) => {
  const renderRightActions = () => (
    <View className="bg-red-500 w-20 items-center justify-center border-b border-red-600">
      <Trash2 color="#ffffff" size={22} />
      <Text className="text-white text-xs font-semibold mt-1">{t('delete')}</Text>
    </View>
  );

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
              {timeStr}
            </Text>
          </View>
        </View>
        <Text style={{ color: colors.text }} className="font-semibold text-base">
          - {formatCurrency(item.price, currency, currencyLocale)}
        </Text>
      </View>
    </Swipeable>
  );
});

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

  const getSectionTitle = (isoDate: string) => {
    const date = new Date(isoDate);
    const now = new Date();
    
    const dDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const dNow = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffTime = dNow.getTime() - dDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return t('today');
    if (diffDays === 1) return t('yesterday');
    
    if (diffDays < 7) {
      const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      return t(dayNames[date.getDay()]);
    }

    // Manually format to "26 Out. 2025" style, avoiding verbose locale connectors like "de"
    const day = date.getDate().toString().padStart(2, '0');
    const monthShort = date.toLocaleDateString(locale, { month: 'short' });
    // Capitalize first letter and ensure dot at end: "out." → "Out."
    const month = monthShort.charAt(0).toUpperCase() + monthShort.slice(1).replace(/\.?$/, '.');

    if (date.getFullYear() !== now.getFullYear()) {
      return `${day} ${month} ${date.getFullYear()}`;
    }
    return `${day} ${month}`;
  };

  const groupedTransactions = useMemo(() => {
    const sorted = [...transactions].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    return sorted.reduce((acc: any[], transaction) => {
      const title = getSectionTitle(transaction.date);
      const existingSection = acc.find(section => section.title === title);
      if (existingSection) {
        existingSection.data.push(transaction);
      } else {
        acc.push({ title, data: [transaction] });
      }
      return acc;
    }, []);
  }, [transactions, locale, t]);

  const renderItem = ({ item }: { item: Transaction }) => {
    const category = getCategory(item.category);
    const timeStr = formatTime(item.date, locale);

    return (
      <TransactionItem 
        item={item}
        category={category}
        colors={colors}
        t={t}
        timeStr={timeStr}
        currency={currency}
        currencyLocale={currencyLocale}
        onRemoveTransaction={onRemoveTransaction}
      />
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
      <SectionList
        sections={groupedTransactions}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        renderSectionHeader={({ section: { title } }) => (
          <View style={{ backgroundColor: colors.background }} className="pt-6 pb-2">
            <Text style={{ color: colors.textMuted }} className="text-xs font-bold uppercase tracking-widest">
              {title}
            </Text>
          </View>
        )}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews={true}
      />
    </View>
  );
}
