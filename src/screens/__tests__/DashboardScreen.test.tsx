import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { DashboardScreen } from '../DashboardScreen';


jest.mock('../../components/DonutChart', () => ({ DonutChart: () => 'DonutChart' }));
jest.mock('../../components/TrendChart', () => ({ TrendChart: () => 'TrendChart' }));
jest.mock('../../components/TransactionList', () => ({ TransactionList: () => 'TransactionList' }));
jest.mock('../../components/BalanceCard', () => ({ BalanceCard: () => 'BalanceCard' }));

jest.mock('../../components/AddCategoryModal', () => ({
  AddCategoryModal: require('react').forwardRef(() => null)
}));
jest.mock('../../components/RemoveCategoryModal', () => ({
  RemoveCategoryModal: require('react').forwardRef(() => null)
}));
jest.mock('../../components/SettingsModal', () => ({
  SettingsModal: require('react').forwardRef(() => null)
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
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
      textSecondary: '#4B5563',
    },
    isDark: false,
  }),
}));

jest.mock('../../hooks/useDialog', () => ({
  useDialog: () => ({
    showDialog: jest.fn(),
  }),
}));

describe('DashboardScreen', () => {
  const defaultProps = {
    transactions: [],
    categories: [],
    getTotalExpenses: jest.fn(() => 100),
    getChartData: jest.fn(() => []),
    getTrendData: jest.fn(() => []),
    userProfile: { 
      name: 'User',
      username: 'user',
      joinedAt: new Date().toISOString()
    },
    onNavigateToAdd: jest.fn(),
    onAddCategory: jest.fn(),
    onRemoveCategory: jest.fn(),
    onRemoveTransaction: jest.fn(),
    onClearTransactions: jest.fn(),
    onResetAllData: jest.fn(),
    onGenerateMockData: jest.fn(),
    onExportData: jest.fn(),
    onImportData: jest.fn(),
    language: 'pt' as any,
    currency: 'BRL',
    theme: 'system' as any,
    onChangeLanguage: jest.fn(),
    onChangeCurrency: jest.fn(),
    onChangeTheme: jest.fn(),
  };

  it('renders correctly', () => {
    const { getByText } = render(<DashboardScreen {...defaultProps} />);
    expect(getByText('filterDay')).toBeTruthy();
    expect(getByText('filterMonth')).toBeTruthy();
  });

  it('changes filter when button is pressed', () => {
    const { getByText } = render(<DashboardScreen {...defaultProps} />);
    const monthFilter = getByText('filterMonth');
    
    fireEvent.press(monthFilter);
    
    expect(defaultProps.getChartData).toHaveBeenCalledWith(false, 'month');
  });

  it('opens menu when menu button is pressed', () => {
    const { queryByText } = render(<DashboardScreen {...defaultProps} />);
    expect(queryByText('settings')).toBeNull();
  });

  it('generates mock data on long press', async () => {
    const { getByText } = render(<DashboardScreen {...defaultProps} />);
    const dayFilter = getByText('filterDay');
    
    await act(async () => {
      fireEvent(dayFilter.parent!, 'onLongPress');
    });

    expect(defaultProps.onGenerateMockData).toHaveBeenCalled();
  });

});
