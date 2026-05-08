import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { CategorySelector } from '../CategorySelector';

// Minimal mock
jest.mock('lucide-react-native', () => ({
  Plus: () => null,
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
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
  }),
}));

describe('CategorySelector', () => {
  const categories = [
    { id: '1', name: 'Food', color: '#FF0000' },
    { id: '2', name: 'Transport', color: '#00FF00' },
  ];

  it('renders categories correctly', () => {
    const { getByText } = render(
      <CategorySelector 
        categories={categories} 
        selectedCategoryId="1" 
        onSelectCategory={jest.fn()} 
        onOpenAddModal={jest.fn()} 
      />
    );
    expect(getByText('Food')).toBeTruthy();
    expect(getByText('Transport')).toBeTruthy();
  });

  it('calls onSelectCategory when a category is pressed', () => {
    const onSelectCategory = jest.fn();
    const { getByText } = render(
      <CategorySelector 
        categories={categories} 
        selectedCategoryId={null} 
        onSelectCategory={onSelectCategory} 
        onOpenAddModal={jest.fn()} 
      />
    );
    fireEvent.press(getByText('Food'));
    expect(onSelectCategory).toHaveBeenCalledWith('1');
  });

  it('calls onOpenAddModal when plus button is pressed', () => {
    const onOpenAddModal = jest.fn();
    const { getByTestId } = render(
      <CategorySelector 
        categories={categories} 
        selectedCategoryId={null} 
        onSelectCategory={jest.fn()} 
        onOpenAddModal={onOpenAddModal} 
      />
    );
    
    fireEvent.press(getByTestId('add-category-button'));
    expect(onOpenAddModal).toHaveBeenCalled();
  });
});
