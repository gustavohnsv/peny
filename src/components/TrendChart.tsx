import React, { memo, useEffect } from 'react';
import { View, Text, Dimensions, ScrollView } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';
import { BarChart3 } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../hooks/useThemeColors';
import { formatCurrency } from '../utils/formatters';
import { ChartFilter } from '../hooks/useTransactions';

interface TrendChartProps {
  data: { value: number; label: string }[];
  filter?: ChartFilter;
  currency: string;
  currencyLocale: string;
}

const CHART_HEIGHT = 180;
const BAR_WIDTH = 20;
const BAR_SPACING = 18;

const SPRING_CONFIG = {
  damping: 20,
  stiffness: 90,
  mass: 1,
};

const AnimatedBar = memo(({ value, maxValue, color, label, isSelected }: any) => {
  const height = useSharedValue(0);
  const targetHeight = maxValue > 0 ? (value / maxValue) * CHART_HEIGHT : 0;
  const { colors } = useThemeColors();

  useEffect(() => {
    height.value = withSpring(targetHeight, SPRING_CONFIG);
  }, [targetHeight]);

  const barStyle = useAnimatedStyle(() => ({
    height: height.value,
    backgroundColor: color,
  }));

  return (
    <View style={{ alignItems: 'center', width: BAR_WIDTH + BAR_SPACING }}>
      <View style={{ height: CHART_HEIGHT, justifyContent: 'flex-end', width: BAR_WIDTH }}>
        <Animated.View 
          style={[
            barStyle, 
            { 
              width: BAR_WIDTH, 
              borderTopLeftRadius: 4,
              borderTopRightRadius: 4,
              opacity: isSelected ? 1 : 0.6
            }
          ]} 
        />
      </View>
      <Text 
        numberOfLines={1}
        style={{ 
          marginTop: 8, 
          fontSize: 10, 
          color: isSelected ? colors.primary : colors.textMuted,
          fontWeight: isSelected ? '700' : '400',
          width: BAR_WIDTH + BAR_SPACING,
          textAlign: 'center'
        }}
      >
        {label}
      </Text>
    </View>
  );
});

export const TrendChart = memo(({ data = [], filter = 'day', currency, currencyLocale }: TrendChartProps) => {
  const { t } = useTranslation();
  const { colors } = useThemeColors();
  const screenWidth = Dimensions.get('window').width;

  const actualMax = data.length > 0 ? Math.max(...data.map(d => d.value), 0) : 0;
  const avgValue = data.length > 0 ? data.reduce((sum, d) => sum + d.value, 0) / data.length : 0;
  
  const roundedMax = actualMax > 100 
    ? Math.ceil(actualMax / 40) * 40 
    : (Math.ceil(actualMax / 20) * 20 || 20);

  const now = new Date();
  const currentIndex = (() => {
    if (filter === 'month') return now.getDate() - 1;
    if (filter === 'all') return now.getMonth();
    return data.length - 1;
  })();

  const gridSteps = [0, 0.25, 0.5, 0.75, 1];
  const isEmpty = actualMax === 0;

  return (
    <Animated.View entering={FadeIn.duration(600)} className="my-6 items-center w-full">
      {isEmpty ? (
        <Animated.View 
          entering={FadeIn.duration(300)}
          exiting={FadeOut.duration(200)}
          style={{ height: CHART_HEIGHT + 30, width: '100%', alignItems: 'center', justifyContent: 'center' }}
        >
          <BarChart3 size={48} color={colors.textMuted} strokeWidth={1.5} style={{ marginBottom: 16, opacity: 0.5 }} />
          <Text style={{ color: colors.textMuted, fontSize: 15, fontWeight: '600', textAlign: 'center', paddingHorizontal: 60, lineHeight: 22 }}>
            {t('noTrendData')}
          </Text>
        </Animated.View>
      ) : (
        <View style={{ height: CHART_HEIGHT + 30, width: '100%', flexDirection: 'row', paddingRight: 20 }}>
          <View style={{ width: 60, height: CHART_HEIGHT, justifyContent: 'space-between', alignItems: 'flex-end', paddingRight: 10 }}>
            {gridSteps.reverse().map((step, i) => (
              <Text key={i} style={{ color: colors.textMuted, fontSize: 10 }}>
                {formatCurrency(roundedMax * step, currency, currencyLocale).split(',')[0]}
              </Text>
            ))}
          </View>

          <View style={{ flex: 1 }}>
            <View style={{ position: 'absolute', width: '100%', height: CHART_HEIGHT }}>
              {gridSteps.map((_, i) => (
                <View 
                  key={i} 
                  style={{ 
                    position: 'absolute', 
                    bottom: (i / (gridSteps.length - 1)) * CHART_HEIGHT, 
                    width: '100%', 
                    height: 1, 
                    backgroundColor: colors.border,
                    opacity: 0.5
                  }} 
                />
              ))}
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: CHART_HEIGHT + 30 }}>
                {data.map((item, index) => (
                  <AnimatedBar 
                    key={`${filter}-${index}-${item.label}`}
                    value={item.value}
                    maxValue={roundedMax}
                    color={colors.primary}
                    label={item.label}
                    isSelected={index === currentIndex}
                  />
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
      )}
      
      <View className="flex-row justify-between w-full px-8 mt-6">
        <View className="items-center">
          <Text style={{ color: colors.textMuted }} className="text-xs uppercase font-bold tracking-widest mb-1">{t('peak')}</Text>
          <Text style={{ color: colors.text }} className="font-semibold">{formatCurrency(actualMax, currency, currencyLocale)}</Text>
        </View>
        <View className="items-center">
          <Text style={{ color: colors.textMuted }} className="text-xs uppercase font-bold tracking-widest mb-1">{t('average')}</Text>
          <Text style={{ color: colors.text }} className="font-semibold">{formatCurrency(avgValue, currency, currencyLocale)}</Text>
        </View>
      </View>
    </Animated.View>
  );
});
