import React, { useMemo, memo, useCallback } from 'react';
import { FlatList, Text, View, Platform, Dimensions, StyleSheet } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  runOnJS, 
  withSpring,
} from 'react-native-reanimated';
import { Trash2 } from 'lucide-react-native';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../hooks/useThemeColors';
import { Category, Transaction, ChartFilter } from '../hooks/useTransactions';
import { formatCurrency, formatTime } from '../utils/formatters';

const SCREEN_WIDTH = Dimensions.get('window').width;
const ITEM_HEIGHT = 72;
const HEADER_HEIGHT = 40;

interface TransactionListProps {
  transactions: Transaction[];
  categories: Category[];
  onRemoveTransaction: (transactionId: string) => Promise<boolean>;
  currency: string;
  currencyLocale: string;
  filter?: ChartFilter;
}

const SkeletonItem = memo(() => {
  const { colors } = useThemeColors();
  return (
    <View style={[styles.skeletonItem, { borderBottomColor: colors.border }]} className="flex-row items-center justify-between px-4 border-b">
      <View className="flex-row items-center flex-1 mr-3">
        <View className="w-10 h-10 rounded-full mr-3" style={{ backgroundColor: colors.surfaceSecondary, opacity: 0.5 }} />
        <View className="flex-1">
          <View style={{ height: 14, width: '60%', backgroundColor: colors.surfaceSecondary, borderRadius: 4, opacity: 0.5 }} />
          <View style={{ height: 10, width: '30%', backgroundColor: colors.surfaceSecondary, borderRadius: 4, marginTop: 8, opacity: 0.3 }} />
        </View>
      </View>
      <View style={{ height: 14, width: 60, backgroundColor: colors.surfaceSecondary, borderRadius: 4, opacity: 0.5 }} />
    </View>
  );
});

const TransactionHeader = memo(({ title, colors }: any) => (
  <View style={[styles.header, { backgroundColor: colors.background }]} className="justify-end pb-1 px-4">
    <Text style={{ color: colors.textMuted }} className="text-[10px] font-bold uppercase tracking-widest">{title}</Text>
  </View>
));

const TransactionItem = memo(({ 
  item, 
  categoryColor, 
  categoryName, 
  categoryIcon,
  colors, 
  timeStr, 
  formattedPrice, 
  onRemoveTransaction
}: any) => {
  const translateX = useSharedValue(0);
  const itemHeight = useSharedValue(ITEM_HEIGHT);
  const opacity = useSharedValue(1);

  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .onUpdate((event) => {
      if (event.translationX < 0) {
        translateX.value = event.translationX;
      }
    })
    .onEnd((event) => {
      if (event.translationX < -SCREEN_WIDTH * 0.25 || event.velocityX < -800) {
        translateX.value = withTiming(-SCREEN_WIDTH, { duration: 150 });
        opacity.value = withTiming(0, { duration: 150 });
        itemHeight.value = withTiming(0, { duration: 200 }, (finished) => {
          if (finished) runOnJS(onRemoveTransaction)(item.id);
        });
      } else {
        translateX.value = withSpring(0, { damping: 20, stiffness: 200 });
      }
    });

  const wrapperStyle = useAnimatedStyle(() => ({
    height: itemHeight.value,
    opacity: opacity.value,
  }));

  const swipeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const backgroundStyle = useAnimatedStyle(() => ({
    opacity: translateX.value < 0 ? 1 : 0,
  }));

  return (
    <Animated.View style={[wrapperStyle, styles.overflowHidden]}>
      <Animated.View style={[styles.deleteBackground, backgroundStyle]}>
        <Trash2 color="#ffffff" size={24} />
      </Animated.View>
      <GestureDetector gesture={panGesture}>
        <Animated.View 
          style={[
            styles.itemContainer,
            { backgroundColor: colors.background, borderBottomColor: colors.border },
            swipeStyle
          ]}
        >
          <View className="flex-row items-center flex-1 mr-3">
            <View className="w-10 h-10 rounded-full items-center justify-center mr-3" style={{ backgroundColor: `${categoryColor}20` }}>
              <FontAwesome6 name={categoryIcon || 'tag'} size={16} color={categoryColor} />
            </View>
            <View className="flex-1">
              <Text style={{ color: colors.text }} className="font-medium text-base" numberOfLines={1}>{categoryName}</Text>
              <Text style={{ color: colors.textMuted }} className="text-xs mt-1">{timeStr}</Text>
            </View>
          </View>
          <Text style={{ color: colors.text }} className="font-semibold text-base">{formattedPrice}</Text>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
});

export function TransactionList({ 
  transactions = [], 
  categories = [], 
  onRemoveTransaction, 
  currency, 
  currencyLocale,
  filter
}: TransactionListProps) {
  const { t, i18n } = useTranslation();
  const { colors: rawColors, isDark } = useThemeColors();
  const locale = i18n.language || 'pt-BR';

  const colors = useMemo(() => rawColors, [isDark]);

  const { flattenedData, totalHeightMap } = useMemo(() => {
    const data: any[] = [];
    const heightMap: number[] = [];
    const catMap = new Map<string, Category>(categories.map(c => [c.id, c]));
    const nowTime = new Date();
    const now = nowTime.toDateString();
    let currentHeader = '';
    let currentOffset = 0;

    transactions.forEach((tx: Transaction) => {
      if (filter !== 'all' && new Date(tx.date) > nowTime) return;

      const date = new Date(tx.date);
      const dayStr = date.toDateString();
      let title = dayStr === now ? t('today') : date.toLocaleDateString(locale, { day: '2-digit', month: 'short' });

      if (title !== currentHeader) {
        data.push({ id: `h-${title}-${dayStr}`, isHeader: true, title });
        heightMap.push(currentOffset);
        currentOffset += HEADER_HEIGHT;
        currentHeader = title;
      }

      const cat = catMap.get(tx.category);
      const formattedTime = formatTime(tx.date, locale);
      let methodStr = tx.paymentMethod ? t(tx.paymentMethod) : '';
      if (tx.paymentMethod === 'credit' && tx.installments && tx.installments > 1) {
        if (tx.installmentIndex !== undefined) {
          methodStr += ` • ${tx.installmentIndex}/${tx.installments}`;
        } else {
          methodStr += ` • ${tx.installments}x`;
        }
      }
      const timeWithMethod = methodStr 
        ? `${formattedTime} • ${methodStr}`
        : formattedTime;

      data.push({
        ...tx,
        isHeader: false,
        categoryName: cat?.name || t('unknownCategory'),
        categoryColor: cat?.color || '#ccc',
        categoryIcon: cat?.icon || 'tag',
        formattedPrice: `- ${formatCurrency(tx.price, currency, currencyLocale)}`,
        timeStr: timeWithMethod
      });
      heightMap.push(currentOffset);
      currentOffset += ITEM_HEIGHT;
    });

    return { flattenedData: data, totalHeightMap: heightMap };
  }, [transactions, categories, locale, t, currency, currencyLocale, filter]);

  const renderItem = useCallback(({ item }: { item: any }) => {
    if (item.isHeader) {
      return <TransactionHeader title={item.title} colors={colors} />;
    }
    return (
      <TransactionItem 
        item={item}
        categoryColor={item.categoryColor}
        categoryName={item.categoryName}
        categoryIcon={item.categoryIcon}
        colors={colors}
        timeStr={item.timeStr}
        formattedPrice={item.formattedPrice}
        onRemoveTransaction={onRemoveTransaction}
      />
    );
  }, [colors, onRemoveTransaction]);

  const getItemLayout = useCallback((_: any, index: number) => ({
    length: flattenedData[index]?.isHeader ? HEADER_HEIGHT : ITEM_HEIGHT,
    offset: totalHeightMap[index] || 0,
    index,
  }), [flattenedData, totalHeightMap]);

  if (transactions.length === 0) {
    return (
      <View className="flex-1 mt-4">
        <View className="justify-end pb-1 px-4 h-10">
          <Text style={{ color: colors.textMuted }} className="text-[10px] font-bold uppercase tracking-widest">{t('noDataPeriod')}</Text>
        </View>
        {[1, 2, 3, 4, 5].map(i => <SkeletonItem key={i} />)}
      </View>
    );
  }

  return (
    <View className="flex-1 mt-2">
      <FlatList
        data={flattenedData}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        showsVerticalScrollIndicator={false}
        initialNumToRender={10}
        maxToRenderPerBatch={5}
        windowSize={11}
        removeClippedSubviews={Platform.OS === 'android'}
        decelerationRate="normal"
        scrollEventThrottle={16}
        updateCellsBatchingPeriod={50}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  overflowHidden: { overflow: 'hidden' },
  deleteBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#ef4444',
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    height: ITEM_HEIGHT,
  },
  header: {
    height: HEADER_HEIGHT,
  },
  skeletonItem: {
    height: ITEM_HEIGHT,
  }
});
