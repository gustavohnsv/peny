import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { RemoveCategoryModal } from '../RemoveCategoryModal';

jest.mock('@gorhom/bottom-sheet', () => {
  const RN = require('react-native');
  return {
    BottomSheetModal: ({ children }: any) => <RN.View>{children}</RN.View>,
    BottomSheetScrollView: ({ children }: any) => <RN.ScrollView>{children}</RN.ScrollView>,
    BottomSheetView: ({ children }: any) => <RN.View>{children}</RN.View>,
    BottomSheetBackdrop: () => null,
  };
});


jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

jest.mock('../../hooks/useThemeColors', () => ({
  useThemeColors: () => ({
    colors: {
      text: '#000000',
      textMuted: '#666666',
      surface: '#FFFFFF',
      border: '#CCCCCC',
    },
    isDark: false,
  }),
}));

const mockShowDialog = jest.fn();
jest.mock('../../hooks/useDialog', () => ({
  useDialog: () => ({
    showDialog: mockShowDialog,
  }),
}));

describe('RemoveCategoryModal', () => {
  const categories = [{ id: '1', name: 'Food', color: '#FF0000' }];
  const transactions = [{ id: 't1', price: 10, category: '1', date: '' }];

  it('renders correctly', () => {
    const { getByText } = render(
      <RemoveCategoryModal 
        categories={categories} 
        transactions={transactions} 
        onRemoveCategory={jest.fn()} 
      />
    );
    expect(getByText('manageCategories')).toBeTruthy();
    expect(getByText('Food')).toBeTruthy();
  });

  it('shows empty state when no categories', () => {
    const { getByText } = render(
      <RemoveCategoryModal 
        categories={[]} 
        transactions={[]} 
        onRemoveCategory={jest.fn()} 
      />
    );
    expect(getByText('noCategories')).toBeTruthy();
  });

  it('calls showDialog when a category is pressed', () => {
    const { getByTestId } = render(
      <RemoveCategoryModal 
        categories={categories} 
        transactions={transactions} 
        onRemoveCategory={jest.fn()} 
      />
    );
    
    fireEvent.press(getByTestId('delete-category-1'));
    expect(mockShowDialog).toHaveBeenCalled();
  });

  it('calls onEditCategory when edit button is pressed', () => {
    const onEditCategory = jest.fn();
    const { getByTestId } = render(
      <RemoveCategoryModal 
        categories={categories} 
        transactions={transactions} 
        onRemoveCategory={jest.fn()} 
        onEditCategory={onEditCategory}
      />
    );
    
    fireEvent.press(getByTestId('edit-category-1'));
    expect(onEditCategory).toHaveBeenCalledWith(categories[0]);
  });
});
