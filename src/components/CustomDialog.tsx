import React from 'react';
import { View, Text, TouchableOpacity, Pressable, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useDialog } from '../hooks/useDialog';
import { useThemeColors } from '../hooks/useThemeColors';

export function CustomDialog() {
  const { visible, options, hideDialog } = useDialog();
  const { colors } = useThemeColors();

  if (!visible || !options) return null;

  const { title, message, buttons } = options;

  return (
    <View 
      style={[StyleSheet.absoluteFill, { zIndex: 999, elevation: 99 }]} 
      pointerEvents="box-none" 
      className="items-center justify-center"
    >
      <Pressable 
        style={StyleSheet.absoluteFill} 
        onPress={hideDialog}
      >
        <Animated.View 
          entering={FadeIn.duration(250)}
          exiting={FadeOut.duration(200)}
          className="flex-1 bg-black/60"
        />
      </Pressable>

      <Animated.View
        entering={FadeIn.duration(300)}
        exiting={FadeOut.duration(200)}
        style={{ 
          backgroundColor: colors.surface,
          borderColor: colors.border,
          width: '85%',
          maxWidth: 360,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 15 },
          shadowOpacity: 0.5,
          shadowRadius: 20,
          elevation: 15,
        }}
        className="rounded-[32px] p-7 border shadow-2xl"
      >
        <Text 
          style={{ color: colors.text }} 
          className="text-xl font-bold mb-3 text-center tracking-tight"
        >
          {title}
        </Text>
        
        <Text 
          style={{ color: colors.textSecondary }} 
          className="text-[16px] leading-6 mb-8 text-center opacity-90"
        >
          {message}
        </Text>

        <View className="flex-row gap-3">
          {buttons && buttons.length > 0 ? (
            buttons.map((btn, index) => {
              const isDestructive = btn.style === 'destructive';
              const isSecondary = btn.style === 'secondary';
              
              let bgColor = colors.primary;
              let textColor = '#ffffff';

              if (isDestructive) {
                bgColor = colors.destructive;
              } else if (isSecondary) {
                bgColor = colors.surfaceSecondary;
                textColor = colors.text;
              }

              return (
                <TouchableOpacity
                  key={index}
                  activeOpacity={0.7}
                  onPress={() => {
                    btn.onPress?.();
                    hideDialog();
                  }}
                  style={{ backgroundColor: bgColor }}
                  className="flex-1 py-4 rounded-2xl items-center justify-center shadow-sm"
                >
                  <Text 
                    style={{ color: textColor }} 
                    className="font-bold text-[15px]"
                  >
                    {btn.text}
                  </Text>
                </TouchableOpacity>
              );
            })
          ) : (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={hideDialog}
              style={{ backgroundColor: colors.primary }}
              className="flex-1 py-4 rounded-2xl items-center justify-center shadow-sm"
            >
              <Text className="text-white font-bold text-[15px]">
                OK
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>
    </View>
  );
}
