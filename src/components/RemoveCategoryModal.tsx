import React, { forwardRef, useCallback, useImperativeHandle, useMemo, useRef } from 'react';
import { Text, TouchableOpacity, View, Pressable } from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import { Trash2 } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../hooks/useThemeColors';
import { Category, Transaction } from '../hooks/useTransactions';
import { useDialog } from '../hooks/useDialog';

export interface RemoveCategoryModalRef {
  present: () => void;
  dismiss: () => void;
}

interface RemoveCategoryModalProps {
  categories: Category[];
  transactions: Transaction[];
  onRemoveCategory: (categoryId: string) => Promise<boolean>;
}

export const RemoveCategoryModal = forwardRef<RemoveCategoryModalRef, RemoveCategoryModalProps>(
  ({ categories, transactions, onRemoveCategory }, ref) => {
    const bottomSheetRef = useRef<BottomSheetModal>(null);
    const { colors, isDark } = useThemeColors();
    const { t } = useTranslation();
    const { showDialog } = useDialog();
    const modalBackgroundColor = colors.surface;

    useImperativeHandle(ref, () => ({
      present: () => {
        bottomSheetRef.current?.present();
      },
      dismiss: () => {
        bottomSheetRef.current?.dismiss();
      },
    }), []);

    const renderBackdrop = useCallback(
      (props: any) => (
        <BottomSheetBackdrop
          {...props}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
          opacity={0.55}
          pressBehavior="close"
        />
      ),
      []
    );

    const handlePressCategory = (category: Category) => {
      const relatedExpenses = transactions.filter(transaction => transaction.category === category.id).length;
      const expenseText = t('expenseCount', { count: relatedExpenses });

      showDialog({
        title: t('removeCategoryConfirmTitle'),
        message: t('removeCategoryConfirmBody', { name: category.name, expenses: expenseText }),
        buttons: [
          { text: t('cancel'), style: 'secondary' },
          {
            text: t('remove'),
            style: 'destructive',
            onPress: async () => {
              const removed = await onRemoveCategory(category.id);
              if (removed) {
                bottomSheetRef.current?.dismiss();
              }
            },
          },
        ]
      });
    };

    return (
      <BottomSheetModal
        ref={bottomSheetRef}
        enableDynamicSizing={true}
        backdropComponent={renderBackdrop}
        enablePanDownToClose
        handleIndicatorStyle={{ backgroundColor: '#a1a1aa', width: 44 }}
        backgroundStyle={{ backgroundColor: modalBackgroundColor }}
      >
        <BottomSheetScrollView 
          style={{ backgroundColor: modalBackgroundColor }}
          className="flex-1 px-6 pt-2"
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          <Text style={{ color: colors.text }} className="text-xl font-semibold mb-2">
            {t('removeCategory')}
          </Text>
          <Text style={{ color: colors.textMuted }} className="mb-5">
            {t('chooseCategoryToDelete')}
          </Text>

          {categories.length === 0 && (
            <View className="py-8 items-center">
              <Text style={{ color: colors.textMuted }} className="text-center">
                {t('noCategories')}
              </Text>
            </View>
          )}

          {categories.map((category) => {
            const relatedExpenses = transactions.filter(transaction => transaction.category === category.id).length;

            return (
              <TouchableOpacity
                key={category.id}
                onPress={() => handlePressCategory(category)}
                style={{ borderBottomColor: colors.border }}
                className="flex-row items-center py-4 border-b active:opacity-70"
              >
                <View className="w-10 h-10 rounded-full items-center justify-center mr-3" style={{ backgroundColor: category.color }}>
                  <Trash2 color="#ffffff" size={18} />
                </View>
                <View className="flex-1">
                  <Text style={{ color: colors.text }} className="font-semibold text-base">
                    {category.name}
                  </Text>
                  <Text style={{ color: colors.textMuted }} className="text-sm">
                    {t('expenseCount', { count: relatedExpenses })}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </BottomSheetScrollView>
      </BottomSheetModal>
    );
  }
);
