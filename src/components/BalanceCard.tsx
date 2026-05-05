import React from 'react';
import { View, Text } from 'react-native';
import { Wallet } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../hooks/useThemeColors';
import { formatCurrency } from '../utils/formatters';

interface BalanceCardProps {
  total: number;
  currency: string;
  currencyLocale: string;
}

export function BalanceCard({ total, currency, currencyLocale }: BalanceCardProps) {
  const { t } = useTranslation();
  const { colors } = useThemeColors();

  return (
    <View 
      style={{ backgroundColor: colors.surface, borderColor: colors.border }}
      className="p-6 rounded-3xl border mb-6"
    >
      <View className="flex-row items-center mb-2">
        <View 
          style={{ backgroundColor: `${colors.primary}20` }}
          className="w-8 h-8 rounded-full items-center justify-center mr-2"
        >
          <Wallet color={colors.primary} size={16} />
        </View>
        <Text style={{ color: colors.textMuted }} className="font-medium text-sm">
          {t('totalSpent')}
        </Text>
      </View>
      
      <Text style={{ color: colors.text }} className="text-3xl font-bold">
        {formatCurrency(total, currency, currencyLocale)}
      </Text>
      
      {/* This section can be expanded later with "This Month", "Last Month", etc. */}
    </View>
  );
}
