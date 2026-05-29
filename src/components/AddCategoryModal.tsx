import React, { useState, useCallback, useMemo, forwardRef, useImperativeHandle, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Keyboard,
} from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetTextInput,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import ColorPicker, { HueSlider, Panel1 } from 'reanimated-color-picker';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../hooks/useThemeColors';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { IconPickerModal } from './IconPickerModal';

export interface AddCategoryModalRef {
  present: (category?: Category) => void;
  dismiss: () => void;
}

interface AddCategoryModalProps {
  onSave: (name: string, color: string, icon?: string, id?: string) => void;
}

const DEFAULT_COLOR = '#10b981';
const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

const MemoizedColorPicker = React.memo(({ selectedColor, onUpdateColor }: { selectedColor: string, onUpdateColor: (color: string) => void }) => {
  return (
    <View style={{ height: 220 }} className="mb-6">
      <ColorPicker
        style={{ flex: 1, gap: 20 }}
        value={selectedColor}
        onCompleteJS={(color) => onUpdateColor(color.hex)}
      >
        <Panel1 
          style={{ borderRadius: 20, flex: 1 }} 
          thumbSize={24}
          thumbColor="#ffffff"
        />
        <HueSlider 
          style={{ borderRadius: 12, height: 24 }} 
          thumbSize={24}
          thumbColor="#ffffff"
        />
      </ColorPicker>
    </View>
  );
});

export const AddCategoryModal = forwardRef<AddCategoryModalRef, AddCategoryModalProps>(
  ({ onSave }, ref) => {
    const [name, setName] = useState('');
    const [selectedColor, setSelectedColor] = useState(DEFAULT_COLOR);
    const [hexInput, setHexInput] = useState(DEFAULT_COLOR);
    const [selectedIcon, setSelectedIcon] = useState('tag');
    const [iconPickerVisible, setIconPickerVisible] = useState(false);
    const [categoryToEdit, setCategoryToEdit] = useState<Category | null>(null);

    const { colors, isDark } = useThemeColors();
    const { t } = useTranslation();
    const modalBackgroundColor = colors.surface;

    const bottomSheetRef = useRef<BottomSheetModal>(null);

    const updateColor = useCallback((color: string) => {
      setSelectedColor(color);
      setHexInput(color.toUpperCase());
    }, []);

    const resetForm = useCallback(() => {
      Keyboard.dismiss();
      setName('');
      updateColor(DEFAULT_COLOR);
      setSelectedIcon('tag');
      setCategoryToEdit(null);
    }, [updateColor]);

    const handleHexChange = useCallback((value: string) => {
      const normalizedValue = value.startsWith('#') ? value : `#${value}`;
      const hexValue = normalizedValue.slice(0, 7);

      setHexInput(hexValue.toUpperCase());

      if (HEX_COLOR_REGEX.test(hexValue)) {
        setSelectedColor(hexValue.toUpperCase());
      }
    }, []);

    const dismiss = useCallback(() => {
      resetForm();
      bottomSheetRef.current?.dismiss();
    }, [resetForm]);

    useImperativeHandle(ref, () => ({
      present: (category?: Category) => {
        Keyboard.dismiss();
        if (category) {
          setCategoryToEdit(category);
          setName(category.name);
          setSelectedColor(category.color);
          setHexInput(category.color.toUpperCase());
          setSelectedIcon(category.icon || 'tag');
        } else {
          setCategoryToEdit(null);
          setName('');
          updateColor(DEFAULT_COLOR);
          setSelectedIcon('tag');
        }
        bottomSheetRef.current?.present();
      },
      dismiss,
    }), [dismiss, updateColor]);

    const handleSave = () => {
      const trimmedName = name.trim();

      if (!trimmedName) return;

      onSave(trimmedName, selectedColor, selectedIcon, categoryToEdit?.id);
      dismiss();
    };

    const handleSheetChanges = useCallback((index: number) => {
      if (index === -1) {
        resetForm();
      }
    }, [resetForm]);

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

    return (
      <BottomSheetModal
        ref={bottomSheetRef}
        enableDynamicSizing={true}
        onChange={handleSheetChanges}
        backdropComponent={renderBackdrop}
        enablePanDownToClose
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        handleIndicatorStyle={{ backgroundColor: colors.textMuted, width: 44 }}
        backgroundStyle={{ backgroundColor: modalBackgroundColor }}
      >
        <BottomSheetView 
          style={{ backgroundColor: colors.surface }}
          className="flex-1 px-6 pt-2 pb-8"
        >
          <Text style={{ color: colors.text }} className="text-xl font-semibold mb-6">
            {categoryToEdit ? t('editCategory') : t('newCategory')}
          </Text>

          <Text style={{ color: colors.textMuted }} className="font-medium mb-2">{t('name')}</Text>
          <View className="flex-row items-center mb-6 gap-3">
            <BottomSheetTextInput
              value={name}
              onChangeText={setName}
              placeholder="Ex: Streaming"
              placeholderTextColor={colors.textMuted}
              keyboardAppearance={isDark ? 'dark' : 'light'}
              style={{ backgroundColor: colors.surfaceSecondary, color: colors.text, borderColor: colors.border, height: 48 }}
              className="flex-1 rounded-xl px-4 border"
              onSubmitEditing={() => Keyboard.dismiss()}
            />

            <TouchableOpacity
              onPress={() => setIconPickerVisible(true)}
              style={{ backgroundColor: colors.surfaceSecondary, borderColor: colors.border, width: 48, height: 48 }}
              className="rounded-xl border items-center justify-center"
            >
              <FontAwesome6 name={selectedIcon} size={20} color={selectedColor} />
            </TouchableOpacity>
          </View>

          <View className="flex-row items-center mb-2">
            <Text style={{ color: colors.textMuted }} className="font-medium">{t('color')}</Text>
            <View className="w-4 h-4 rounded-full ml-2" style={{ backgroundColor: selectedColor }} />
          </View>

          <MemoizedColorPicker 
            selectedColor={selectedColor} 
            onUpdateColor={updateColor} 
          />

          <BottomSheetTextInput
            value={hexInput}
            onChangeText={handleHexChange}
            placeholder="#10B981"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={7}
            keyboardAppearance={isDark ? 'dark' : 'light'}
            style={{ backgroundColor: colors.surfaceSecondary, color: colors.text, borderColor: colors.border }}
            className="rounded-xl px-4 py-3 mb-6 border"
            onSubmitEditing={() => Keyboard.dismiss()}
          />

          <View className="flex-row gap-4 mt-auto">
            <TouchableOpacity
              onPress={dismiss}
              style={{ backgroundColor: colors.surfaceSecondary }}
              className="flex-1 py-4 rounded-xl items-center"
            >
              <Text style={{ color: colors.textSecondary }} className="font-semibold text-lg">{t('cancel')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleSave}
              disabled={!name.trim()}
              style={{ backgroundColor: name.trim() ? colors.primary : colors.surfaceSecondary }}
              className="flex-1 py-4 rounded-xl items-center"
            >
              <Text style={{ color: name.trim() ? '#ffffff' : colors.textMuted }} className="font-semibold text-lg">
                {t('save')}
              </Text>
            </TouchableOpacity>
          </View>
        </BottomSheetView>

        <IconPickerModal
          visible={iconPickerVisible}
          onClose={() => setIconPickerVisible(false)}
          selectedIcon={selectedIcon}
          selectedColor={selectedColor}
          onSelectIcon={setSelectedIcon}
        />
      </BottomSheetModal>
    );
  }
);
