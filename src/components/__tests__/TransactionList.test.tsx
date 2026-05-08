import React from 'react';
import { render } from '@testing-library/react-native';
import { TransactionList } from '../TransactionList';


jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'pt-BR' },
  }),
}));

jest.mock('../../hooks/useThemeColors', () => ({
  useThemeColors: () => ({
    colors: {
      background: '#FFFFFF',
      surface: '#FFFFFF',
      surfaceSecondary: '#F3F4F6',
      border: '#E5E7EB',
      primary: '#000000',
      text: '#111827',
      textMuted: '#6B7280',
    },
    isDark: false,
  }),
}));


jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => {};
  return Reanimated;
});

jest.mock('react-native-gesture-handler', () => {
  const { View } = require('react-native');
  return {
    GestureDetector: ({ children }: any) => children,
    Gesture: {
      Pan: () => ({
        activeOffsetX: jest.fn().mockReturnThis(),
        onUpdate: jest.fn().mockReturnThis(),
        onEnd: jest.fn().mockReturnThis(),
      }),
    },
  };
});

describe('TransactionList', () => {
  const mockTransactions = [
    { id: '1', price: 50, category: 'cat_1', date: new Date().toISOString() },
  ];
  const mockCategories = [
    { id: 'cat_1', name: 'Food', color: '#FF0000' },
  ];

  it('renders transactions correctly', () => {
    const { getByText } = render(
      <TransactionList
        transactions={mockTransactions}
        categories={mockCategories}
        onRemoveTransaction={jest.fn()}
        currency="BRL"
        currencyLocale="pt-BR"
      />
    );

    expect(getByText('Food')).toBeTruthy();
    expect(getByText(/- R\$\s?50,00/)).toBeTruthy();
  });

  it('renders empty state when no transactions', () => {
    const { getByText } = render(
      <TransactionList
        transactions={[]}
        categories={mockCategories}
        onRemoveTransaction={jest.fn()}
        currency="BRL"
        currencyLocale="pt-BR"
      />
    );

    expect(getByText('noDataPeriod')).toBeTruthy();
  });
});
