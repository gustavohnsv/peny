import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { AddScreen } from '../AddScreen';

jest.mock('../../components/CurrencyInput', () => ({
  CurrencyInput: ({ onChangeValue }: any) => {
    const { TouchableOpacity, Text } = require('react-native');
    return (
      <TouchableOpacity testID="mock-currency-input" onPress={() => onChangeValue(150)}>
        <Text>MockCurrency</Text>
      </TouchableOpacity>
    );
  }
}));

jest.mock('../../components/CategorySelector', () => ({
  CategorySelector: ({ onSelectCategory }: any) => {
    const { TouchableOpacity, Text } = require('react-native');
    return (
      <TouchableOpacity testID="mock-category-selector" onPress={() => onSelectCategory('cat_1')}>
        <Text>MockCategory</Text>
      </TouchableOpacity>
    );
  }
}));

jest.mock('../../components/AddCategoryModal', () => ({
  AddCategoryModal: require('react').forwardRef(() => null)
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
      textSecondary: '#4B5563',
    },
    isDark: false,
  }),
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

describe('AddScreen', () => {
  const defaultProps = {
    categories: [{ id: 'cat_1', name: 'Food', color: '#FF0000' }],
    userName: 'User',
    currency: 'BRL',
    currencyLocale: 'pt-BR',
    onAddTransaction: jest.fn(),
    onAddCategory: jest.fn(),
    onNavigateToDashboard: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders payment method selector with initial value', () => {
    const { getByText, queryByText } = render(<AddScreen {...defaultProps} />);
    expect(getByText('credit')).toBeTruthy();
    expect(queryByText('debit')).toBeNull();
    expect(queryByText('pix')).toBeNull();
  });

  it('selects payment method by cycling and calls onAddTransaction on save', () => {
    const { getByTestId, getByText } = render(<AddScreen {...defaultProps} />);
    
    fireEvent.press(getByTestId('mock-currency-input'));
    fireEvent.press(getByTestId('mock-category-selector'));
    
    const paymentButton = getByText('credit');
    
    // Cycle to 'debit'
    fireEvent.press(paymentButton);
    expect(getByText('debit')).toBeTruthy();
    
    // Cycle to 'pix'
    fireEvent.press(getByText('debit'));
    expect(getByText('pix')).toBeTruthy();
    
    const saveButton = getByText('save');
    fireEvent.press(saveButton);
    
    expect(defaultProps.onAddTransaction).toHaveBeenCalledWith(150, 'cat_1', 'pix');
  });
});
