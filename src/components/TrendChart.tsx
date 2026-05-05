import React, { memo } from 'react';
import { View, Text, Dimensions } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';
import { useThemeColors } from '../hooks/useThemeColors';
import { formatCurrency } from '../utils/formatters';
import { ChartFilter } from '../hooks/useTransactions';

interface TrendChartProps {
  data: { value: number; label: string }[];
  filter?: ChartFilter;
  currency: string;
  currencyLocale: string;
}

export const TrendChart = memo(({ data = [], filter = 'day', currency, currencyLocale }: TrendChartProps) => {
  const { colors } = useThemeColors();
  const screenWidth = Dimensions.get('window').width;

  const actualMax = data.length > 0 ? Math.max(...data.map(d => d.value), 0) : 0;
  const avgValue = data.length > 0 ? data.reduce((sum, d) => sum + d.value, 0) / data.length : 0;
  
  // Calculate a rounded max for clean Y-axis steps
  const roundedMax = actualMax > 100 
    ? Math.ceil(actualMax / 40) * 40 
    : (Math.ceil(actualMax / 20) * 20 || 20);

  // Determine which bar index represents the CURRENT period
  const now = new Date();
  const currentIndex = (() => {
    if (filter === 'month') {
      // Index is today's day (1-indexed), so day-1 = array index
      return now.getDate() - 1;
    }
    if (filter === 'all') {
      // Index is current month (0-indexed)
      return now.getMonth();
    }
    // filter === 'day': data is last 7 days, last item (index 6) = today
    return data.length - 1;
  })();

  const visibleWidth = screenWidth - 20;
  const barWidth = 24;
  const spacing = 16;
  
  // Build chart data: highlight current period bar, dim others
  const chartData = data.map((item, index) => ({
    value: item.value,
    label: item.label,
    frontColor: index === currentIndex ? colors.primary : `${colors.primary}50`,
    labelTextStyle: { 
      color: index === currentIndex ? colors.primary : colors.textMuted, 
      fontSize: 10,
      fontWeight: index === currentIndex ? ('700' as const) : ('400' as const),
      width: barWidth + spacing,
      textAlign: 'center' as const,
    }
  }));

  return (
    <View className="my-6 items-center w-full">
      <View style={{ width: visibleWidth, overflow: 'hidden' }}>
        <BarChart
          data={chartData}
          width={visibleWidth - 75}
          height={180}
          barWidth={barWidth}
          spacing={spacing}
          initialSpacing={10}
          endSpacing={0}
          noOfSections={4}
          maxValue={roundedMax}
          barBorderRadius={6}
          showFractionalValues={false}
          
          // Grid / Rules Config
          rulesType="solid"
          rulesColor={`${colors.textMuted}20`}
          yAxisThickness={0}
          xAxisThickness={0}
          
          // Y-Axis Config
          showYAxisIndices={false}
          yAxisLabelWidth={60}
          yAxisTextStyle={{ 
            color: colors.textMuted, 
            fontSize: 10,
            textAlign: 'left' as const,
          }}
          yAxisLabelPrefix=""
          yAxisSide={0}
        />
      </View>
      
      <View className="flex-row justify-between w-full px-8 mt-4">
        <View className="items-center">
          <Text style={{ color: colors.textMuted }} className="text-xs uppercase font-bold tracking-widest mb-1">PICO</Text>
          <Text style={{ color: colors.text }} className="font-semibold">{formatCurrency(actualMax, currency, currencyLocale)}</Text>
        </View>
        <View className="items-center">
          <Text style={{ color: colors.textMuted }} className="text-xs uppercase font-bold tracking-widest mb-1">MÉDIA</Text>
          <Text style={{ color: colors.text }} className="font-semibold">{formatCurrency(avgValue, currency, currencyLocale)}</Text>
        </View>
      </View>
    </View>
  );
});
