import React, { useMemo, memo } from 'react';
import { FlatList, Text, View, Platform } from 'react-native';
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
  categoryColor, 
  categoryName, 
  colors, 
  timeStr, 
  formattedPrice, 
  onRemoveTransaction 
}: any) => {
  const renderRightActions = () => (
    <View className="bg-red-500 w-20 items-center justify-center border-b border-red-600">
      <Trash2 color="#ffffff" size={22} />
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
        style={{ 
          backgroundColor: colors.background, 
          borderBottomColor: colors.border,
          height: 72 // Fixed height for getItemLayout
        }}
        className="flex-row items-center justify-between px-4 border-b"
      >
        <View className="flex-row items-center flex-1 mr-3">
          <View
            className="w-10 h-10 rounded-full items-center justify-center mr-3"
            style={{ backgroundColor: `${categoryColor}20` }}
          >
            <View
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: categoryColor }}
            />
          </View>
          <View className="flex-1">
            <Text style={{ color: colors.text }} className="font-medium text-base">
              {categoryName}
            </Text>
            <Text style={{ color: colors.textMuted }} className="text-xs mt-1">
              {timeStr}
            </Text>
          </View>
        </View>
        <Text style={{ color: colors.text }} className="font-semibold text-base">
          {formattedPrice}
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

    const categoryMap = new Map(categories.map(c => [c.id, c]));

    return sorted.reduce((acc: any[], transaction) => {
      const title = getSectionTitle(transaction.date);
      let section = acc.find(s => s.title === title);
      
      if (!section) {
        section = { title, data: [] };
        acc.push(section);
      }

      const category = categoryMap.get(transaction.category);
      const enrichedItem = {
        ...transaction,
        categoryName: category?.name || t('unknownCategory'),
        categoryColor: category?.color || '#a1a1aa',
        formattedPrice: `- ${formatCurrency(transaction.price, currency, currencyLocale)}`,
        timeStr: formatTime(transaction.date, locale)
      };

      section.data.push(enrichedItem);
      return acc;
    }, []);
  }, [transactions, categories, locale, t, currency, currencyLocale]);

  const flattenedData = useMemo(() => {
    const data: any[] = [];
    groupedTransactions.forEach(section => {
      data.push({ isHeader: true, title: section.title, id: `header-${section.title}` });
      section.data.forEach(item => {
        data.push({ isHeader: false, ...item });
      });
    });
    return data;
  }, [groupedTransactions]);

  const renderItem = React.useCallback(({ item }: { item: any }) => {
    if (item.isHeader) {
      return (
        <View style={{ backgroundColor: colors.background, height: 48 }} className="pt-6 pb-2 px-4">
          <Text style={{ color: colors.textMuted }} className="text-xs font-bold uppercase tracking-widest">
            {item.title}
          </Text>
        </View>
      );
    }

    return (
      <TransactionItem 
        item={item}
        categoryColor={item.categoryColor}
        categoryName={item.categoryName}
        colors={colors}
        timeStr={item.timeStr}
        formattedPrice={item.formattedPrice}
        onRemoveTransaction={onRemoveTransaction}
      />
    );
  }, [colors, onRemoveTransaction]);

  const getItemLayout = React.useCallback((data: any, index: number) => {
    let offset = 0;
    for (let i = 0; i < index; i++) {
      offset += data[i].isHeader ? 48 : 72;
    }
    return {
      length: data[index].isHeader ? 48 : 72,
      offset: offset,
      index,
    };
  }, []);

  if (transactions.length === 0) {
    return (
      <View className="py-8 items-center">
        <Text style={{ color: colors.textMuted }}>{t('noTransactions')}</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 mt-4">
      <FlatList
        data={flattenedData}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        showsVerticalScrollIndicator={false}
        initialNumToRender={20}
        maxToRenderPerBatch={10}
        windowSize={10}
        updateCellsBatchingPeriod={50}
        decelerationRate={0.85}
        removeClippedSubviews={Platform.OS === 'android'}
      />
    </View>
  );
}
