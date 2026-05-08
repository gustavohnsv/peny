import React from 'react';
import { render } from '@testing-library/react-native';
import { BalanceCard } from '../BalanceCard';


jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

jest.mock('../../hooks/useThemeColors', () => ({
  useThemeColors: () => ({
    colors: {
      surface: '#FFFFFF',
      border: '#E5E7EB',
      primary: '#000000',
      text: '#111827',
      textMuted: '#6B7280',
    },
  }),
}));


jest.mock('lucide-react-native', () => ({
  Wallet: () => 'WalletIcon',
}));

describe('BalanceCard', () => {
  it('renders correctly with given props', () => {
    const { getByText } = render(
      <BalanceCard 
        total={1250.50} 
        currency="BRL" 
        currencyLocale="pt-BR" 
      />
    );

    expect(getByText('totalSpent')).toBeTruthy();

    const formattedValue = getByText(/R\$\s?1\.250,50/);
    expect(formattedValue).toBeTruthy();
  });
});
