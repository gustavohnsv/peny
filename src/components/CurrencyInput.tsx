import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TextInputProps } from 'react-native';
import { formatCurrencyInput } from '../utils/formatters';
import { useThemeColors } from '../hooks/useThemeColors';

interface CurrencyInputProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  value: number; // in float, e.g. 1.23
  onChangeValue: (val: number) => void;
  currencySymbol?: string;
  locale?: string;
  size?: 'default' | 'hero';
}

export function CurrencyInput({ 
  value, 
  onChangeValue, 
  currencySymbol = 'R$', 
  locale = 'pt-BR', 
  size = 'default', 
  ...props 
}: CurrencyInputProps) {
  const [digits, setDigits] = useState<string>('');
  const { colors, isDark } = useThemeColors();
  const isHero = size === 'hero';

  useEffect(() => {
    if (value === 0 && digits !== '') {
      setDigits('');
    }
  }, [value]);

  const handleChangeText = (text: string) => {
    const numericText = text.replace(/[^0-9]/g, '');
    const cleanText = numericText.replace(/^0+/, '');
    
    setDigits(cleanText);

    if (cleanText === '') {
      onChangeValue(0);
    } else {
      const floatVal = parseInt(cleanText, 10) / 100;
      onChangeValue(floatVal);
    }
  };

  return (
    <View className="relative items-center justify-center">
      <View className="flex-row items-center justify-center">
        <Text 
          style={{ color: colors.textMuted }}
          className={`font-light mr-2 ${isHero ? 'text-5xl' : 'text-4xl'}`}
        >
          {currencySymbol}
        </Text>
        <Text 
          style={{ color: colors.text }}
          className={`font-bold tracking-tight ${isHero ? 'text-7xl' : 'text-6xl'}`}
        >
          {formatCurrencyInput(digits, locale)}
        </Text>
      </View>

      <TextInput
        {...props}
        value={digits}
        onChangeText={handleChangeText}
        keyboardType="number-pad"
        keyboardAppearance={isDark ? 'dark' : 'light'}
        className="absolute w-full h-full opacity-0"
        maxLength={12}
        caretHidden={true}
        style={{ color: 'transparent', backgroundColor: 'transparent' }}
      />
    </View>
  );
}
