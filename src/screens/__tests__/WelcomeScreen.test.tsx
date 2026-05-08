import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { WelcomeScreen } from '../WelcomeScreen';

jest.mock('lucide-react-native', () => ({
  TrendingUp: () => 'TrendingUp',
  PiggyBank: () => 'PiggyBank',
  Download: () => 'Download',
  Wallet: () => 'Wallet',
  BarChart3: () => 'BarChart3',
  HandCoins: () => 'HandCoins',
  Banknote: () => 'Banknote',
  MoreHorizontal: () => 'MoreHorizontal',
}));

jest.mock('react-native-reanimated', () => {
  const RN = require('react-native');
  return {
    View: RN.View,
    FadeIn: { duration: () => ({}) },
    FadeOut: { duration: () => ({}) },
    default: {
      View: RN.View,
    },
  };
});

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

jest.mock('../../hooks/useThemeColors', () => ({
  useThemeColors: () => ({
    colors: {
      primary: '#000000',
      background: '#FFFFFF',
      surface: '#FFFFFF',
      surfaceSecondary: '#F3F4F6',
      border: '#E5E7EB',
      text: '#111827',
      textMuted: '#6B7280',
      textSecondary: '#4B5563',
    },
    isDark: false,
  }),
}));

describe('WelcomeScreen', () => {
  it('navigates through steps and completes profile', async () => {
    const onComplete = jest.fn(() => Promise.resolve(true));
    const { getByText, getByPlaceholderText } = render(<WelcomeScreen onComplete={onComplete} />);

    // Step 1: Intro
    fireEvent.press(getByText('Vamos começar'));

    // Step 2: Usage Reason
    fireEvent.press(getByText('Quero economizar'));

    // Step 3: Profile
    fireEvent.changeText(getByPlaceholderText('John Doe'), 'John');
    fireEvent.changeText(getByPlaceholderText('johndoe'), 'johnny');

    await act(async () => {
      fireEvent.press(getByText('continue'));
    });

    expect(onComplete).toHaveBeenCalledWith({
      name: 'John',
      username: '@johnny',
      usageReason: 'Quero economizar',
    });
  });
});
