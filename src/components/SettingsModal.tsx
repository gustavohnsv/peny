import React, { forwardRef, useCallback, useImperativeHandle, useMemo, useRef } from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import { Check, ChevronRight, Languages, Trash2, User, Moon, Sun, Monitor } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../hooks/useThemeColors';
import { Language, Theme, languageLocales, languageNames, themeNames, supportedLanguages, supportedThemes } from '../i18n';
import { UserProfile } from '../hooks/useUserProfile';
import { getCurrencyByCode, supportedCurrencies } from '../constants/currencies';

export interface SettingsModalRef {
  present: () => void;
  dismiss: () => void;
}

interface SettingsModalProps {
  profile: UserProfile;
  language: Language;
  currency: string;
  theme: Theme;
  onChangeLanguage: (language: Language) => Promise<void>;
  onChangeCurrency: (currency: string) => Promise<void>;
  onChangeTheme: (theme: Theme) => Promise<void>;
  onResetAllData: () => Promise<boolean>;
}

export const SettingsModal = forwardRef<SettingsModalRef, SettingsModalProps>(
  ({ profile, language, currency, theme, onChangeLanguage, onChangeCurrency, onChangeTheme, onResetAllData }, ref) => {
    const bottomSheetRef = useRef<BottomSheetModal>(null);
    const languageModalRef = useRef<BottomSheetModal>(null);
    const currencyModalRef = useRef<BottomSheetModal>(null);
    const themeModalRef = useRef<BottomSheetModal>(null);
    const { colors, isDark } = useThemeColors();
    const { t } = useTranslation();
    const modalBackgroundColor = colors.surface;

    useImperativeHandle(ref, () => ({
      present: () => {
        requestAnimationFrame(() => {
          bottomSheetRef.current?.present();
        });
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

    const joinedAt = new Date(profile.joinedAt).toLocaleDateString(languageLocales[language], {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });

    const handleResetPress = () => {
      Alert.alert(
        t('deleteAllDataTitle'),
        t('deleteAllDataBody'),
        [
          { text: t('cancel'), style: 'cancel' },
          {
            text: t('deleteEverything'),
            style: 'destructive',
            onPress: async () => {
              const reset = await onResetAllData();
              if (reset) {
                bottomSheetRef.current?.dismiss();
              }
            },
          },
        ]
      );
    };

    return (
      <>
        <BottomSheetModal
        ref={bottomSheetRef}
        enableDynamicSizing={true}
        backdropComponent={renderBackdrop}
        enablePanDownToClose
        handleIndicatorStyle={{ backgroundColor: '#a1a1aa', width: 44 }}
        backgroundStyle={{ backgroundColor: modalBackgroundColor }}
      >
        <BottomSheetView 
          style={{ backgroundColor: colors.surface }}
          className="flex-1 px-6 pt-2 pb-8"
        >
          <Text style={{ color: colors.text }} className="text-xl font-semibold mb-6">
            {t('settings')}
          </Text>

          <View className="flex-row items-center mb-6">
            <View 
              style={{ backgroundColor: `${colors.primary}20` }}
              className="w-12 h-12 rounded-full items-center justify-center mr-4"
            >
              <User color={colors.primary} size={24} />
            </View>
            <View className="flex-1">
              <Text style={{ color: colors.text }} className="text-lg font-semibold">
                {profile.name}
              </Text>
              <Text style={{ color: colors.textSecondary }}>
                {profile.username}
              </Text>
            </View>
          </View>

          <View 
            style={{ backgroundColor: colors.surfaceSecondary, borderColor: colors.border }}
            className="rounded-2xl border overflow-hidden mb-6"
          >
            <View 
              style={{ borderBottomColor: colors.border }}
              className="px-4 py-4 border-b"
            >
              <Text style={{ color: colors.textMuted }} className="text-sm mb-1">{t('name')}</Text>
              <Text style={{ color: colors.text }} className="font-medium">{profile.name}</Text>
            </View>
            <View 
              style={{ borderBottomColor: colors.border }}
              className="px-4 py-4 border-b"
            >
              <Text style={{ color: colors.textMuted }} className="text-sm mb-1">{t('alias')}</Text>
              <Text style={{ color: colors.text }} className="font-medium">{profile.username}</Text>
            </View>
            <View className="px-4 py-4">
              <Text style={{ color: colors.textMuted }} className="text-sm mb-1">{t('joinedApp')}</Text>
              <Text style={{ color: colors.text }} className="font-medium">{joinedAt}</Text>
            </View>
          </View>

          <Text style={{ color: colors.textMuted }} className="font-medium mb-2">{t('preferences')}</Text>
          <View 
            style={{ backgroundColor: colors.surfaceSecondary, borderColor: colors.border }}
            className="rounded-2xl border overflow-hidden mb-6"
          >
            <TouchableOpacity
              onPress={() => {
                requestAnimationFrame(() => {
                  languageModalRef.current?.present();
                });
              }}
              style={{ borderBottomColor: colors.border }}
              className="flex-row items-center px-4 py-4 border-b"
            >
              <View 
                style={{ backgroundColor: `${colors.primary}20` }}
                className="w-10 h-10 rounded-full items-center justify-center mr-3"
              >
                <Languages color={colors.primary} size={20} />
              </View>
              <View className="flex-1">
                <Text style={{ color: colors.text }} className="font-medium">{t('language')}</Text>
                <Text style={{ color: colors.textMuted }} className="text-sm">{t(languageNames[language])}</Text>
              </View>
              <ChevronRight color={colors.textMuted} size={20} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                requestAnimationFrame(() => {
                  currencyModalRef.current?.present();
                });
              }}
              style={{ borderBottomColor: colors.border }}
              className="flex-row items-center px-4 py-4 border-b"
            >
              <View 
                style={{ backgroundColor: `${colors.primary}20` }}
                className="w-10 h-10 rounded-full items-center justify-center mr-3"
              >
                <Text className="font-bold text-lg" style={{ color: colors.primary }}>
                  {getCurrencyByCode(currency).symbol}
                </Text>
              </View>
              <View className="flex-1">
                <Text style={{ color: colors.text }} className="font-medium">{t('currency')}</Text>
                <Text style={{ color: colors.textMuted }} className="text-sm">{getCurrencyByCode(currency).name} ({currency})</Text>
              </View>
              <ChevronRight color={colors.textMuted} size={20} />
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={() => {
                requestAnimationFrame(() => {
                  themeModalRef.current?.present();
                });
              }}
              className="flex-row items-center px-4 py-4"
            >
              <View 
                style={{ backgroundColor: `${colors.primary}20` }}
                className="w-10 h-10 rounded-full items-center justify-center mr-3"
              >
                {theme === 'light' && <Sun color={colors.primary} size={20} />}
                {theme === 'dark' && <Moon color={colors.primary} size={20} />}
                {theme === 'system' && <Monitor color={colors.primary} size={20} />}
              </View>
              <View className="flex-1">
                <Text style={{ color: colors.text }} className="font-medium">{t('theme')}</Text>
                <Text style={{ color: colors.textMuted }} className="text-sm">{t(themeNames[theme])}</Text>
              </View>
              <ChevronRight color={colors.textMuted} size={20} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={handleResetPress}
            className="flex-row items-center justify-center bg-red-500 py-4 rounded-xl mt-auto"
            activeOpacity={0.85}
          >
            <Trash2 color="#ffffff" size={20} />
            <Text className="text-white font-semibold text-lg ml-2">{t('deleteAllData')}</Text>
          </TouchableOpacity>
        </BottomSheetView>
      </BottomSheetModal>

      <BottomSheetModal
        ref={languageModalRef}
        enableDynamicSizing={true}
        backdropComponent={renderBackdrop}
        enablePanDownToClose
        handleIndicatorStyle={{ backgroundColor: '#a1a1aa', width: 44 }}
        backgroundStyle={{ backgroundColor: modalBackgroundColor }}
      >
        <BottomSheetScrollView 
          style={{ backgroundColor: colors.surface }}
          className="flex-1 px-6 pt-2"
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          <Text style={{ color: colors.text }} className="text-xl font-semibold mb-5">
            {t('selectLanguage')}
          </Text>

          {supportedLanguages.map((supportedLanguage) => {
            const isSelected = supportedLanguage === language;

            return (
              <TouchableOpacity
                key={supportedLanguage}
                onPress={async () => {
                  await onChangeLanguage(supportedLanguage);
                  languageModalRef.current?.dismiss();
                }}
                style={{ borderBottomColor: colors.border }}
                className="flex-row items-center py-4 border-b"
              >
                <Text style={{ color: colors.text }} className="font-medium flex-1">
                  {t(languageNames[supportedLanguage])}
                </Text>
                <Text style={{ color: colors.textMuted }} className="mr-3">
                  {languageLocales[supportedLanguage]}
                </Text>
                {isSelected && <Check color={colors.primary} size={20} />}
              </TouchableOpacity>
            );
          })}
        </BottomSheetScrollView>
      </BottomSheetModal>

      <BottomSheetModal
        ref={currencyModalRef}
        index={0}
        snapPoints={['80%']}
        backdropComponent={renderBackdrop}
        enablePanDownToClose
        handleIndicatorStyle={{ backgroundColor: '#a1a1aa', width: 44 }}
        backgroundStyle={{ backgroundColor: modalBackgroundColor }}
      >
        <BottomSheetScrollView 
          style={{ backgroundColor: colors.surface }}
          className="flex-1 px-6 pt-2"
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          <Text style={{ color: colors.text }} className="text-xl font-semibold mb-5">
            {t('selectCurrency')}
          </Text>

          {supportedCurrencies.map((supportedCurrency) => {
            const isSelected = supportedCurrency.code === currency;

            return (
              <TouchableOpacity
                key={supportedCurrency.code}
                onPress={async () => {
                  await onChangeCurrency(supportedCurrency.code);
                  currencyModalRef.current?.dismiss();
                }}
                style={{ borderBottomColor: colors.border }}
                className="flex-row items-center py-4 border-b"
              >
                <View 
                  style={{ backgroundColor: colors.surfaceSecondary }}
                  className="w-10 h-10 rounded-full items-center justify-center mr-3"
                >
                  <Text style={{ color: colors.textMuted }} className="font-medium">
                    {supportedCurrency.symbol}
                  </Text>
                </View>
                <View className="flex-1">
                  <Text style={{ color: colors.text }} className="font-medium">
                    {supportedCurrency.name}
                  </Text>
                  <Text style={{ color: colors.textMuted }} className="text-sm">
                    {supportedCurrency.code}
                  </Text>
                </View>
                {isSelected && <Check color={colors.primary} size={20} />}
              </TouchableOpacity>
            );
          })}
        </BottomSheetScrollView>
      </BottomSheetModal>
      <BottomSheetModal
        ref={themeModalRef}
        enableDynamicSizing={true}
        backdropComponent={renderBackdrop}
        enablePanDownToClose
        handleIndicatorStyle={{ backgroundColor: '#a1a1aa', width: 44 }}
        backgroundStyle={{ backgroundColor: modalBackgroundColor }}
      >
        <BottomSheetScrollView 
          style={{ backgroundColor: colors.surface }}
          className="flex-1 px-6 pt-2"
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          <Text style={{ color: colors.text }} className="text-xl font-semibold mb-5">
            {t('selectTheme')}
          </Text>

          {supportedThemes.map((supportedTheme) => {
            const isSelected = supportedTheme === theme;

            return (
              <TouchableOpacity
                key={supportedTheme}
                onPress={async () => {
                  await onChangeTheme(supportedTheme);
                  themeModalRef.current?.dismiss();
                }}
                style={{ borderBottomColor: colors.border }}
                className="flex-row items-center py-4 border-b"
              >
                <View 
                  style={{ backgroundColor: colors.surfaceSecondary }}
                  className="w-10 h-10 rounded-full items-center justify-center mr-3"
                >
                  {supportedTheme === 'light' && <Sun color={colors.textSecondary} size={20} />}
                  {supportedTheme === 'dark' && <Moon color={colors.textSecondary} size={20} />}
                  {supportedTheme === 'system' && <Monitor color={colors.textSecondary} size={20} />}
                </View>
                <Text style={{ color: colors.text }} className="font-medium flex-1">
                  {t(themeNames[supportedTheme])}
                </Text>
                {isSelected && <Check color={colors.primary} size={20} />}
              </TouchableOpacity>
            );
          })}
        </BottomSheetScrollView>
      </BottomSheetModal>
    </>
  );
}
);
