import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Plus } from 'lucide-react-native';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../hooks/useThemeColors';
import { Category } from '../hooks/useTransactions';

interface CategorySelectorProps {
  categories: Category[];
  selectedCategoryId: string | null;
  onSelectCategory: (id: string) => void;
  onOpenAddModal: () => void;
}

export function CategorySelector({
  categories,
  selectedCategoryId,
  onSelectCategory,
  onOpenAddModal,
}: CategorySelectorProps) {
  const { t } = useTranslation();
  const { colors } = useThemeColors();

  return (
    <View className="my-4">
      <Text style={{ color: colors.textMuted }} className="mb-2 font-medium">{t('category')}</Text>
      
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
        {categories.map((cat) => {
          const isSelected = selectedCategoryId === cat.id;
          return (
            <TouchableOpacity
              key={cat.id}
              onPress={() => onSelectCategory(cat.id)}
              style={{ 
                backgroundColor: isSelected ? colors.surfaceSecondary : colors.surface,
                borderColor: isSelected ? colors.border : 'transparent'
              }}
              className="mr-3 px-4 py-2 rounded-full border flex-row items-center"
            >
              <FontAwesome6 name={cat.icon || 'tag'} size={14} color={cat.color} className="mr-2" />
              <Text 
                style={{ color: isSelected ? colors.text : colors.textMuted }}
                className={isSelected ? 'font-medium' : ''}
              >
                {cat.name}
              </Text>
            </TouchableOpacity>
          );
        })}

        <TouchableOpacity
          testID="add-category-button"
          onPress={onOpenAddModal}
          style={{ backgroundColor: colors.surfaceSecondary }}
          className="w-10 h-10 rounded-full items-center justify-center mr-4"
        >
          <Plus size={20} color={colors.primary} />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
