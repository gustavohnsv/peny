import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { PiggyBank, TrendingUp } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../hooks/useThemeColors';
import { UserProfile } from '../hooks/useUserProfile';

interface WelcomeScreenProps {
  onComplete: (profile: Omit<UserProfile, 'joinedAt'>) => Promise<boolean>;
}

export function WelcomeScreen({ onComplete }: WelcomeScreenProps) {
  const [step, setStep] = useState<'intro' | 'profile'>('intro');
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
    });
    setSaving(false);

    if (!saved) {
      alert(t('profileSaveError'));
    }
  };

  if (step === 'intro') {
    return (
      <View style={{ backgroundColor: colors.background }} className="flex-1 justify-center">
        <View 
          style={{ backgroundColor: `${colors.primary}20` }}
          className="w-16 h-16 rounded-2xl items-center justify-center mb-8"
        >
          <PiggyBank color={colors.primary} size={32} />
        </View>

        <Text style={{ color: colors.text }} className="text-4xl font-bold mb-5">
          {t('appName')}
        </Text>
        <Text style={{ color: colors.textSecondary }} className="text-lg leading-7 mb-8">
          {t('appIntro')}
        </Text>

        <View 
          style={{ backgroundColor: colors.surface, borderColor: colors.border }}
          className="flex-row items-center border rounded-2xl px-4 py-4 mb-10"
        >
          <View 
            style={{ backgroundColor: `${colors.primary}20` }}
            className="w-10 h-10 rounded-full items-center justify-center mr-3"
          >
            <TrendingUp color={colors.primary} size={20} />
          </View>
          <Text style={{ color: colors.textSecondary }} className="flex-1">
            {t('appIntroDetail')}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => setStep('profile')}
          style={{ backgroundColor: colors.primary }}
          className="py-5 rounded-2xl items-center"
          activeOpacity={0.85}
        >
          <Text className="text-white font-semibold text-lg">{t('start')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ backgroundColor: colors.background }}
      className="flex-1 justify-center"
    >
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
        <View 
          style={{ borderColor: colors.border }}
          className="px-4 py-4 border-r"
        >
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
        <Text 
          style={{ color: canSave && !saving ? '#ffffff' : colors.textMuted }}
          className="font-semibold text-lg"
        >
          {saving ? t('saving') : t('continue')}
        </Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}
