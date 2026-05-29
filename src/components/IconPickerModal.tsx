import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
  Dimensions,
  StyleSheet,
  Pressable,
} from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../hooks/useThemeColors';

const SCREEN_HEIGHT = Dimensions.get('window').height;

interface IconPickerModalProps {
  visible: boolean;
  onClose: () => void;
  selectedIcon: string;
  selectedColor: string;
  onSelectIcon: (iconName: string) => void;
}

const CATEGORIES = [
  { id: 'all', key: 'allIcons', label: 'Todos' },
  { id: 'food', key: 'food', label: 'Alimentação', icons: ['utensils', 'burger', 'pizza-slice', 'mug-hot', 'cookie', 'ice-cream', 'wine-glass'] },
  { id: 'health', key: 'health', label: 'Saúde', icons: ['pills', 'kit-medical', 'heart-pulse', 'tooth', 'dumbbell'] },
  { id: 'transport', key: 'transport', label: 'Transporte', icons: ['bus', 'train', 'taxi', 'car', 'motorcycle', 'plane', 'bicycle', 'gas-pump'] },
  { id: 'lazer', key: 'lazer', label: 'Lazer', icons: ['gamepad', 'film', 'music', 'tv', 'ticket', 'guitar', 'umbrella-beach', 'palette', 'camera', 'dice'] },
  { id: 'brands', key: 'brands', label: 'Marcas', icons: ['steam', 'youtube', 'amazon', 'google-play', 'apple', 'playstation', 'xbox', 'spotify', 'twitch', 'discord'] },
  { id: 'other', key: 'other', label: 'Outros', icons: ['tag', 'wallet', 'credit-card', 'money-bill-wave', 'receipt', 'piggy-bank', 'chart-line', 'bag-shopping', 'cart-shopping', 'gift', 'house', 'key', 'gear', 'bell', 'graduation-cap', 'book', 'briefcase', 'paw', 'baby', 'scissors'] }
];

const ALL_ICONS = CATEGORIES.reduce<string[]>((acc, category) => {
  if (category.icons) {
    return [...acc, ...category.icons];
  }
  return acc;
}, []);

export function IconPickerModal({
  visible,
  onClose,
  selectedIcon,
  selectedColor,
  onSelectIcon,
}: IconPickerModalProps) {
  const { t } = useTranslation();
  const { colors, isDark } = useThemeColors();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredIcons = useMemo(() => {
    let list = ALL_ICONS;
    if (activeCategory !== 'all') {
      const cat = CATEGORIES.find(c => c.id === activeCategory);
      list = cat?.icons || [];
    }
    if (search.trim()) {
      const term = search.toLowerCase();
      list = list.filter(icon => icon.toLowerCase().includes(term));
    }
    return list;
  }, [activeCategory, search]);

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.container}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose}>
          <Animated.View
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(150)}
            style={styles.backdrop}
          />
        </Pressable>

        <Animated.View
          entering={SlideInDown.duration(250)}
          exiting={SlideOutDown.duration(200)}
          style={[styles.sheet, { backgroundColor: colors.surface }]}
        >
          <View style={[styles.handle, { backgroundColor: colors.textMuted }]} />

          <Text style={[styles.title, { color: colors.text }]}>
            {t('selectIcon')}
          </Text>

          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder={t('searchIcon')}
            placeholderTextColor={colors.textMuted}
            keyboardAppearance={isDark ? 'dark' : 'light'}
            style={[
              styles.searchInput,
              { backgroundColor: colors.surfaceSecondary, color: colors.text, borderColor: colors.border }
            ]}
          />

          <View style={styles.categoryContainer}>
            <FlatList
              horizontal
              data={CATEGORIES}
              keyExtractor={item => item.id}
              showsHorizontalScrollIndicator={false}
              renderItem={({ item }) => {
                const isActive = activeCategory === item.id;
                return (
                  <TouchableOpacity
                    onPress={() => setActiveCategory(item.id)}
                    style={[
                      styles.categoryTab,
                      isActive && { backgroundColor: `${selectedColor}15` }
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryText,
                        { color: isActive ? selectedColor : colors.textMuted },
                        isActive && styles.activeCategoryText
                      ]}
                    >
                      {item.key === 'allIcons' ? t('allIcons') : (item.key === 'lazer' ? t('lazer') : item.label)}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
          </View>

          <FlatList
            data={filteredIcons}
            keyExtractor={item => item}
            numColumns={5}
            columnWrapperStyle={styles.columnWrapper}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => {
              const isSelected = selectedIcon === item;
              return (
                <TouchableOpacity
                  testID={`icon-button-${item}`}
                  onPress={() => {
                    onSelectIcon(item);
                    onClose();
                  }}
                  style={[
                    styles.iconButton,
                    { backgroundColor: colors.surfaceSecondary },
                    isSelected && { backgroundColor: `${selectedColor}20`, borderColor: selectedColor }
                  ]}
                >
                  <FontAwesome6
                    name={item}
                    size={24}
                    color={isSelected ? selectedColor : colors.text}
                  />
                </TouchableOpacity>
              );
            }}
          />

          <TouchableOpacity
            onPress={onClose}
            style={[styles.closeButton, { backgroundColor: colors.surfaceSecondary }]}
          >
            <Text style={{ color: colors.textSecondary, fontWeight: '600', fontSize: 16 }}>
              {t('cancel')}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  sheet: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 32,
    maxHeight: SCREEN_HEIGHT * 0.8,
    minHeight: SCREEN_HEIGHT * 0.5,
  },
  handle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
    opacity: 0.5,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  searchInput: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    fontSize: 15,
    marginBottom: 16,
  },
  categoryContainer: {
    marginBottom: 16,
    marginHorizontal: -24,
    paddingHorizontal: 24,
  },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 99,
    marginRight: 8,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
  },
  activeCategoryText: {
    fontWeight: '700',
  },
  listContent: {
    paddingBottom: 24,
  },
  columnWrapper: {
    justifyContent: 'flex-start',
    marginBottom: 12,
  },
  iconButton: {
    width: '17.5%',
    marginRight: '3.125%',
    aspectRatio: 1,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  closeButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 8,
  },
});
