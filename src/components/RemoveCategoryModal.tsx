import React, { forwardRef, useCallback, useImperativeHandle, useMemo, useRef } from 'react';
import { Text, TouchableOpacity, View, Pressable } from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import { Trash2 } from 'lucide-react-native';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../hooks/useThemeColors';
import { Category, Transaction } from '../hooks/useTransactions';
import { useDialog } from '../hooks/useDialog';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

export interface RemoveCategoryModalRef {
  present: () => void;
  dismiss: () => void;
}

interface RemoveCategoryModalProps {
  categories: Category[];
  transactions: Transaction[];
  onRemoveCategory: (categoryId: string) => Promise<boolean>;
  onEditCategory?: (category: Category) => void;
}

export const RemoveCategoryModal = forwardRef<RemoveCategoryModalRef, RemoveCategoryModalProps>(
  ({ categories, transactions, onRemoveCategory, onEditCategory }, ref) => {
    const bottomSheetRef = useRef<BottomSheetModal>(null);
    const { colors, isDark } = useThemeColors();
    const { t } = useTranslation();
    const { showDialog } = useDialog();
    const insets = useSafeAreaInsets();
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
        <BottomSheetView style={{ backgroundColor: modalBackgroundColor, paddingBottom: Math.max(insets.bottom, 20) + 8 }}>
          <View className="px-6 pt-6 pb-2">
            <Text style={{ color: colors.text }} className="text-xl font-semibold">
              {t('manageCategories')}
            </Text>
          </View>
          <BottomSheetScrollView 
            style={{ backgroundColor: modalBackgroundColor, maxHeight: 400 }}
            className="px-6"
            contentContainerStyle={{ paddingBottom: 12 }}
          >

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
                <View
                  key={category.id}
                  style={{ borderBottomColor: colors.border }}
                  className="flex-row items-center py-3.5 border-b"
                >
                  <View className="w-10 h-10 items-center justify-center mr-3">
                    <FontAwesome6 name={category.icon || 'tag'} size={20} color={category.color} />
                  </View>
                  <View className="flex-1 mr-3">
                    <Text style={{ color: colors.text }} className="font-semibold text-base">
                      {category.name}
                    </Text>
                    <Text style={{ color: colors.textMuted }} className="text-sm">
                      {t('expenseCount', { count: relatedExpenses })}
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-3">
                    <TouchableOpacity
                      testID={`edit-category-${category.id}`}
                      onPress={() => onEditCategory?.(category)}
                      style={{ backgroundColor: colors.surfaceSecondary, width: 36, height: 36, borderRadius: 18 }}
                      className="items-center justify-center active:opacity-70"
                    >
                      <FontAwesome6 name="pencil" size={14} color={colors.textSecondary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      testID={`delete-category-${category.id}`}
                      onPress={() => handlePressCategory(category)}
                      style={{ backgroundColor: `${colors.destructive}15`, width: 36, height: 36, borderRadius: 18 }}
                      className="items-center justify-center active:opacity-70"
                    >
                      <FontAwesome6 name="trash" size={14} color={colors.destructive} />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </BottomSheetScrollView>
        </BottomSheetView>
      </BottomSheetModal>
    );
  }
);
