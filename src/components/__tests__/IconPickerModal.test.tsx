import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { IconPickerModal } from '../IconPickerModal';

jest.mock('@expo/vector-icons/FontAwesome6', () => {
  return () => null;
});

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

jest.mock('../../hooks/useThemeColors', () => ({
  useThemeColors: () => ({
    colors: {
      text: '#000000',
      textSecondary: '#333333',
      textMuted: '#666666',
      surface: '#FFFFFF',
      surfaceSecondary: '#EEEEEE',
      border: '#CCCCCC',
      primary: '#000000',
    },
    isDark: false,
  }),
}));

describe('IconPickerModal', () => {
  it('renders list of icons when visible', () => {
    const onSelectIcon = jest.fn();
    const onClose = jest.fn();
    const { getByText, getByTestId } = render(
      <IconPickerModal
        visible={true}
        onClose={onClose}
        selectedIcon="tag"
        selectedColor="#FF0000"
        onSelectIcon={onSelectIcon}
      />
    );
    expect(getByText('selectIcon')).toBeTruthy();
    expect(getByTestId('icon-button-utensils')).toBeTruthy();
  });

  it('calls onSelectIcon and onClose when an icon is selected', () => {
    const onSelectIcon = jest.fn();
    const onClose = jest.fn();
    const { getByTestId } = render(
      <IconPickerModal
        visible={true}
        onClose={onClose}
        selectedIcon="tag"
        selectedColor="#FF0000"
        onSelectIcon={onSelectIcon}
      />
    );
    fireEvent.press(getByTestId('icon-button-utensils'));
    expect(onSelectIcon).toHaveBeenCalledWith('utensils');
    expect(onClose).toHaveBeenCalled();
  });

  it('calls onClose when close button is pressed', () => {
    const onSelectIcon = jest.fn();
    const onClose = jest.fn();
    const { getByText } = render(
      <IconPickerModal
        visible={true}
        onClose={onClose}
        selectedIcon="tag"
        selectedColor="#FF0000"
        onSelectIcon={onSelectIcon}
      />
    );
    fireEvent.press(getByText('cancel'));
    expect(onClose).toHaveBeenCalled();
  });
});
