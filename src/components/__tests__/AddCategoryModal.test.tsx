import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { AddCategoryModal } from '../AddCategoryModal';

jest.mock('@gorhom/bottom-sheet', () => {
  const RN = require('react-native');
  return {
    BottomSheetModal: ({ children, present, dismiss }: any) => <RN.View>{children}</RN.View>,
    BottomSheetView: ({ children }: any) => <RN.View>{children}</RN.View>,
    BottomSheetTextInput: (props: any) => <RN.TextInput {...props} />,
    BottomSheetBackdrop: () => null,
  };
});

jest.mock('reanimated-color-picker', () => ({
  __esModule: true,
  default: ({ children }: any) => <>{children}</>,
  HueSlider: () => null,
  Panel1: () => null,
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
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
    },
    isDark: false,
  }),
}));

describe('AddCategoryModal', () => {
  it('renders correctly when present', () => {
    const onSave = jest.fn();
    const { getByText, getByPlaceholderText } = render(
      <AddCategoryModal onSave={onSave} />
    );
    
    // The modal is rendered but hidden by BottomSheetModal usually.
    // In our mock it's just a View.
    expect(getByText('newCategory')).toBeTruthy();
    expect(getByPlaceholderText('Ex: Streaming')).toBeTruthy();
  });

  it('calls onSave when save button is pressed with name', () => {
    const onSave = jest.fn();
    const { getByText, getByPlaceholderText } = render(
      <AddCategoryModal onSave={onSave} />
    );
    
    const input = getByPlaceholderText('Ex: Streaming');
    fireEvent.changeText(input, 'Games');
    
    fireEvent.press(getByText('save'));
    
    expect(onSave).toHaveBeenCalledWith('Games', expect.any(String), expect.any(String), undefined);
  });

  it('does not call onSave if name is empty', () => {
    const onSave = jest.fn();
    const { getByText } = render(
      <AddCategoryModal onSave={onSave} />
    );
    
    fireEvent.press(getByText('save'));
    expect(onSave).not.toHaveBeenCalled();
  });
});
