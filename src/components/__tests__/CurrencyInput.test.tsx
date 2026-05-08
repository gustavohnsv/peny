import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { CurrencyInput } from '../CurrencyInput';

jest.mock('../../hooks/useThemeColors', () => ({
  useThemeColors: () => ({
    colors: {
      text: '#000000',
      textMuted: '#666666',
    },
    isDark: false,
  }),
}));

describe('CurrencyInput', () => {
  it('renders with initial value', () => {
    const { getByText } = render(
      <CurrencyInput value={0} onChangeValue={jest.fn()} />
    );
    expect(getByText('0,00')).toBeTruthy();
  });

  it('calls onChangeValue when text changes', () => {
    const onChangeValue = jest.fn();
    const { getByDisplayValue } = render(
      <CurrencyInput value={0} onChangeValue={onChangeValue} />
    );
    
    // The TextInput is hidden but we can find it by value (empty initially)
    const input = getByDisplayValue('');
    fireEvent.changeText(input, '123');
    
    expect(onChangeValue).toHaveBeenCalledWith(1.23);
  });

  it('handles empty input correctly', () => {
    const onChangeValue = jest.fn();
    const { getByDisplayValue } = render(
      <CurrencyInput value={1.23} onChangeValue={onChangeValue} />
    );
    
    // We need to trigger the digits state change.
    // In our test, value=1.23 doesn't automatically set digits because digits is local state.
    // But handleChangeText will set it.
    const input = getByDisplayValue('');
    fireEvent.changeText(input, '123');
    fireEvent.changeText(input, '');
    
    expect(onChangeValue).toHaveBeenCalledWith(0);
  });
});
