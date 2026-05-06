import React, { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { Banknote, BarChart3, Download, HandCoins, MoreHorizontal, PiggyBank, TrendingUp, Wallet } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../hooks/useThemeColors';
import { UserProfile } from '../hooks/useUserProfile';

interface WelcomeScreenProps {
  onComplete: (profile: Omit<UserProfile, 'joinedAt'>) => Promise<boolean>;
}

export function WelcomeScreen({ onComplete }: WelcomeScreenProps) {
  const [step, setStep] = useState<'intro' | 'usageReason' | 'profile'>('intro');
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [saving, setSaving] = useState(false);
  const { colors, isDark } = useThemeColors();
  const { t } = useTranslation();

  const cleanUsername = username.trim().replace(/^@+/, '');
  const normalizedUsername = `@${cleanUsername}`;
  const canSave = name.trim().length > 1 && cleanUsername.length > 0;

  const handleUsernameChange = (value: string) => {
    setUsername(value.replace(/@/g, '').replace(/\s/g, '').toLowerCase());
  };

  const handleSave = async () => {
    if (!canSave || saving) return;
    setSaving(true);
    const saved = await onComplete({
      name: name.trim(),
      username: normalizedUsername.toLowerCase(),
      usageReason: selectedReason || undefined,
    });
    setSaving(false);
    if (!saved) alert(t('profileSaveError'));
  };

  const splashIcon = isDark 
    ? require('../../assets/splash-icon-light.png') 
    : require('../../assets/splash-icon-dark.png');

  const renderIntro = () => (
    <View className="flex-1 justify-center px-6 pt-4">
      <View className="items-center mb-12">
        <Image 
          source={splashIcon}
          style={{ width: 120, height: 120, borderRadius: 28 }}
          resizeMode="contain"
        />
        <Text style={{ color: colors.text }} className="text-5xl font-bold mt-4 pb-2">
          {t('appName')}
        </Text>
      </View>

      <View className="mb-12">
        <Text style={{ color: colors.textSecondary }} className="text-lg leading-7 mb-4">
          {t('appIntro')}
        </Text>
        
        <View className="gap-y-4 mt-4">
          <View style={{ backgroundColor: colors.surface, borderColor: colors.border }} className="flex-row items-center border rounded-2xl p-4 shadow-sm">
            <View style={{ backgroundColor: `${colors.primary}15` }} className="p-2 rounded-lg mr-4">
              <TrendingUp color={colors.primary} size={20} />
            </View>
            <Text style={{ color: colors.textSecondary }} className="flex-1 text-sm leading-5">
              {t('appIntroDetail')}
            </Text>
          </View>

          <View style={{ backgroundColor: colors.surface, borderColor: colors.border }} className="flex-row items-center border rounded-2xl p-4 shadow-sm">
            <View style={{ backgroundColor: `${colors.primary}15` }} className="p-2 rounded-lg mr-4">
              <PiggyBank color={colors.primary} size={20} />
            </View>
            <Text style={{ color: colors.textSecondary }} className="flex-1 text-sm leading-5">
              Gerencie seus gastos de forma simples e direta.
            </Text>
          </View>

          <View style={{ backgroundColor: colors.surface, borderColor: colors.border }} className="flex-row items-center border rounded-2xl p-4 shadow-sm">
            <View style={{ backgroundColor: `${colors.primary}15` }} className="p-2 rounded-lg mr-4">
              <Download color={colors.primary} size={20} />
            </View>
            <Text style={{ color: colors.textSecondary }} className="flex-1 text-sm leading-5">
              Exporte seus relatórios para CSV e tenha controle total dos seus dados.
            </Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        onPress={() => setStep('usageReason')}
        style={{ backgroundColor: colors.primary }}
        className="py-5 rounded-2xl items-center"
        activeOpacity={0.85}
      >
        <Text className="text-white font-semibold text-lg">Vamos começar</Text>
      </TouchableOpacity>
    </View>
  );

  const renderUsageReason = () => {
    const reasons = [
      { id: 'track', label: 'Quero acompanhar meus gastos', icon: <Wallet color={colors.primary} size={20} /> },
      { id: 'organize', label: 'Quero organizar minhas finanças', icon: <BarChart3 color={colors.primary} size={20} /> },
      { id: 'learn', label: 'Quero aprender a cuidar do meu dinheiro', icon: <HandCoins color={colors.primary} size={20} /> },
      { id: 'save', label: 'Quero economizar', icon: <Banknote color={colors.primary} size={20} /> },
      { id: 'other', label: 'Outros motivos', icon: <MoreHorizontal color={colors.primary} size={20} /> },
    ];

    return (
      <View className="flex-1 justify-center px-6 pt-4">
        <Text style={{ color: colors.text }} className="text-3xl font-bold mb-3">
          Qual o seu principal objetivo?
        </Text>
        <Text style={{ color: colors.textMuted }} className="text-base mb-8">
          Isso nos ajuda a personalizar sua experiência.
        </Text>

        <View className="gap-y-4">
          {reasons.map((reason) => (
            <TouchableOpacity
              key={reason.id}
              onPress={() => {
                setSelectedReason(reason.label);
                setStep('profile');
              }}
              style={{ backgroundColor: colors.surface, borderColor: colors.border }}
              className="flex-row items-center border rounded-2xl p-5 shadow-sm"
              activeOpacity={0.7}
            >
              <View style={{ backgroundColor: `${colors.primary}15` }} className="p-3 rounded-xl mr-4">
                {reason.icon}
              </View>
              <Text style={{ color: colors.textSecondary }} className="flex-1 text-base font-medium">
                {reason.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const renderProfile = () => (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <View className="flex-1 justify-center px-6 pt-4">
        <Text style={{ color: colors.text }} className="text-3xl font-bold mb-3">
          {t('welcomeProfileTitle')}
        </Text>
        <Text style={{ color: colors.textMuted }} className="text-base mb-8">
          {t('welcomeProfileHelp')}
        </Text>

        <Text style={{ color: colors.textMuted }} className="font-medium mb-2">{t('name')}</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="John Doe"
          placeholderTextColor={colors.textMuted}
          keyboardAppearance={isDark ? 'dark' : 'light'}
          style={{ backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }}
          className="rounded-xl px-4 py-4 mb-5 border"
        />

        <Text style={{ color: colors.textMuted }} className="font-medium mb-2">{t('alias')}</Text>
        <View 
          style={{ backgroundColor: colors.surface, borderColor: colors.border }}
          className="flex-row items-center rounded-xl mb-8 border overflow-hidden"
        >
          <View style={{ borderColor: colors.border }} className="px-4 py-4 border-r">
            <Text style={{ color: colors.textMuted }} className="font-semibold">@</Text>
          </View>
          <TextInput
            value={username}
            onChangeText={handleUsernameChange}
            placeholder="johndoe"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardAppearance={isDark ? 'dark' : 'light'}
            style={{ color: colors.text }}
            className="flex-1 px-4 py-4"
          />
        </View>

        <TouchableOpacity
          onPress={handleSave}
          disabled={!canSave || saving}
          style={{ backgroundColor: canSave && !saving ? colors.primary : colors.surfaceSecondary }}
          className="py-5 rounded-2xl items-center"
          activeOpacity={0.85}
        >
          <Text style={{ color: canSave && !saving ? '#ffffff' : colors.textMuted }} className="font-semibold text-lg">
            {saving ? t('saving') : t('continue')}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Animated.View 
        key={step}
        entering={FadeIn.duration(400)}
        exiting={FadeOut.duration(300)}
        style={{ flex: 1 }}
      >
        {step === 'intro' && renderIntro()}
        {step === 'usageReason' && renderUsageReason()}
        {step === 'profile' && renderProfile()}
      </Animated.View>
    </View>
  );
}
