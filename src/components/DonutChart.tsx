import React from 'react';
import { View, Text } from 'react-native';
import { PieChart } from 'react-native-gifted-charts';
import { useThemeColors } from '../hooks/useThemeColors';
import { formatCurrency } from '../utils/formatters';

interface DonutChartProps {
  data: { value: number; color: string; text: string }[];
  total: number;
  currency: string;
  currencyLocale: string;
}

export function DonutChart({ data, total, currency, currencyLocale }: DonutChartProps) {
  const { colors, isDark } = useThemeColors();

  const chartData = data.length > 0 
    ? data.map(item => ({
        ...item,
        text: item.text.length > 10 ? item.text.substring(0, 10) + '...' : item.text,
      }))
    : [{ value: 1, color: colors.chartOthers, text: 'VAZ' }];

  return (
    <View className="items-center justify-center my-6">
      <View className="ml-0">
        <PieChart
          donut
          radius={100}
          innerRadius={60}
          data={chartData}
          showText={false}
          backgroundColor="transparent"
        />
      </View>
      
      {/* Legend */}
      <View className="flex-row flex-wrap justify-center mt-6">
        {data.map((item, index) => (
          <View key={index} className="flex-row items-center mx-3 my-1">
            <View 
              className="w-3 h-3 rounded-full mr-2" 
              style={{ backgroundColor: item.color }} 
            />
            <Text style={{ color: colors.textMuted }} className="text-sm">{item.text}</Text>
            <Text style={{ color: colors.text }} className="text-sm font-semibold ml-1">
              ({formatCurrency(item.value, currency, currencyLocale)})
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
