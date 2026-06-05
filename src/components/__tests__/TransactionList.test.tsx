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

  it('renders credit transactions with installments correctly', () => {
    const installmentsTx = [
      { id: 'tx_cred_3', price: 75, category: 'cat_1', date: new Date().toISOString(), paymentMethod: 'credit' as const, installments: 3, installmentIndex: 2 },
    ];
    const { getByText } = render(
      <TransactionList
        transactions={installmentsTx}
        categories={mockCategories}
        onRemoveTransaction={jest.fn()}
        currency="BRL"
        currencyLocale="pt-BR"
      />
    );

    expect(getByText('Food')).toBeTruthy();
    expect(getByText(/credit • 2\/3/)).toBeTruthy();
  });

  it('renders credit transactions without installments correctly', () => {
    const singleCredTx = [
      { id: 'tx_cred_1', price: 30, category: 'cat_1', date: new Date().toISOString(), paymentMethod: 'credit' as const },
    ];
    const { getByText, queryByText } = render(
      <TransactionList
        transactions={singleCredTx}
        categories={mockCategories}
        onRemoveTransaction={jest.fn()}
        currency="BRL"
        currencyLocale="pt-BR"
      />
    );

    expect(getByText('Food')).toBeTruthy();
    expect(getByText(/credit/)).toBeTruthy();
    expect(queryByText(/credit • 1x/)).toBeNull();
  });

  it('filters out future transactions from the transaction list', () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const futureTxs = [
      { id: 'tx_future', price: 40, category: 'cat_1', date: tomorrow.toISOString(), paymentMethod: 'credit' as const },
    ];
    
    const { queryByText } = render(
      <TransactionList
        transactions={futureTxs}
        categories={mockCategories}
        onRemoveTransaction={jest.fn()}
        currency="BRL"
        currencyLocale="pt-BR"
      />
    );

    expect(queryByText('Food')).toBeNull();
  });

  it('displays future transactions when filter is all', () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const futureTxs = [
      { id: 'tx_future', price: 40, category: 'cat_1', date: tomorrow.toISOString(), paymentMethod: 'credit' as const },
    ];
    
    const { getByText } = render(
      <TransactionList
        transactions={futureTxs}
        categories={mockCategories}
        onRemoveTransaction={jest.fn()}
        currency="BRL"
        currencyLocale="pt-BR"
        filter="all"
      />
    );

    expect(getByText('Food')).toBeTruthy();
  });
});
