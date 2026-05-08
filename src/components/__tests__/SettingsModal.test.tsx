import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SettingsModal } from '../SettingsModal';

// Mocks de extrema simplicidade para evitar erros de transformação
jest.mock('lucide-react-native', () => ({
  Check: () => null,
  ChevronRight: () => null,
  Languages: () => null,
  Trash2: () => null,
  User: () => null,
  Moon: () => null,
  Sun: () => null,
  Monitor: () => null,
}));

jest.mock('@gorhom/bottom-sheet', () => ({
  BottomSheetModal: ({ children }: any) => children,
  BottomSheetScrollView: ({ children }: any) => children,
  BottomSheetView: ({ children }: any) => children,
  BottomSheetBackdrop: () => null,
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { changeLanguage: jest.fn() },
  }),
  initReactI18next: { type: '3rdParty', init: jest.fn() },
}));

jest.mock('../../i18n', () => ({
  __esModule: true,
  languageNames: { pt: 'Português', en: 'English' },
  themeNames: { light: 'Light', dark: 'Dark', system: 'System' },
  supportedLanguages: ['pt', 'en'],
  supportedThemes: ['light', 'dark', 'system'],
  languageLocales: { pt: 'pt-BR', en: 'en-US' },
}));

jest.mock('../../constants/currencies', () => ({
  getCurrencyByCode: () => ({ symbol: 'R$', name: 'Real' }),
  supportedCurrencies: [{ code: 'BRL', symbol: 'R$', name: 'Real' }],
}));

jest.mock('../../hooks/useThemeColors', () => ({
  useThemeColors: () => ({
    colors: {
      text: '#000000',
      textMuted: '#666666',
      surface: '#FFFFFF',
      surfaceSecondary: '#EEEEEE',
      border: '#CCCCCC',
      primary: '#000000',
      destructive: '#FF0000',
    },
    isDark: false,
  }),
}));

jest.mock('../../hooks/useDialog', () => {
  const mockShowDialogFn = jest.fn();
  return {
    useDialog: () => ({
      showDialog: mockShowDialogFn,
    }),
  };
});

describe('SettingsModal', () => {
  const profile = { name: 'John', username: '@john', joinedAt: '2023-01-01T00:00:00Z' };
  const mockProps = {
    profile,
    language: 'pt' as any,
    currency: 'BRL',
    theme: 'light' as any,
    onChangeLanguage: jest.fn(),
    onChangeCurrency: jest.fn(),
    onChangeTheme: jest.fn(),
    onResetAllData: jest.fn(),
  };

  it('renders correctly', () => {
    const { getAllByText, getByText } = render(<SettingsModal {...mockProps} />);
    expect(getAllByText('John').length).toBeGreaterThan(0);
    expect(getAllByText('@john').length).toBeGreaterThan(0);
    expect(getByText('settings')).toBeTruthy();
  });

  it('calls showDialog when delete everything is pressed', () => {
    const { useDialog } = require('../../hooks/useDialog');
    const mockShowDialogFn = useDialog().showDialog;
    
    const { getByText } = render(<SettingsModal {...mockProps} />);
    fireEvent.press(getByText('deleteAllData'));
    expect(mockShowDialogFn).toHaveBeenCalled();
  });
});
