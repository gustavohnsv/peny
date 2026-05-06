import React, { memo, useState, useEffect, useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Svg, { Path, G, Circle } from 'react-native-svg';
import Animated, { 
  useAnimatedProps, 
  useSharedValue, 
  withTiming, 
  createAnimatedComponent,
  FadeIn,
  FadeOut,
  withSpring,
} from 'react-native-reanimated';
import { PieChart } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../hooks/useThemeColors';
import { formatCurrency } from '../utils/formatters';

const AnimatedPath = createAnimatedComponent(Path);

interface DonutChartProps {
  data: { value: number; color: string; text: string; id: string }[];
  total: number;
  currency: string;
  currencyLocale: string;
}

const SIZE = 280;
const CX = SIZE / 2;
const CY = SIZE / 2;
const OUTER_R = 128;
const INNER_R = 82;
const GAP_DEG = 1.5;

const SPRING_CONFIG = {
  damping: 25,
  stiffness: 120,
  mass: 0.8,
};

function polarToXY(cx: number, cy: number, r: number, angleDeg: number) {
  'worklet';
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function slicePath(
  cx: number, cy: number,
  outerR: number, innerR: number,
  startAngle: number, endAngle: number
): string {
  'worklet';
  const sweep = endAngle - startAngle;
  if (sweep <= 0) return '';
  
  const os = polarToXY(cx, cy, outerR, startAngle);
  const oe = polarToXY(cx, cy, outerR, endAngle);
  const ie = polarToXY(cx, cy, innerR, endAngle);
  const is_ = polarToXY(cx, cy, innerR, startAngle);
  const large = sweep > 180 ? 1 : 0;
  
  return [
    `M ${os.x} ${os.y}`,
    `A ${outerR} ${outerR} 0 ${large} 1 ${oe.x} ${oe.y}`,
    `L ${ie.x} ${ie.y}`,
    `A ${innerR} ${innerR} 0 ${large} 0 ${is_.x} ${is_.y}`,
    'Z',
  ].join(' ');
}

const AnimatedSlice = memo(({ targetStart, targetSweep, color, isDimmed, onPress }: any) => {
  const startAngle = useSharedValue(targetStart);
  const sweepAngle = useSharedValue(targetSweep);
  const opacity = useSharedValue(1);

  useEffect(() => {
    startAngle.value = withSpring(targetStart, SPRING_CONFIG);
    sweepAngle.value = withSpring(targetSweep, SPRING_CONFIG);
  }, [targetStart, targetSweep]);

  useEffect(() => {
    opacity.value = withTiming(isDimmed ? 0.35 : 1, { duration: 200 });
  }, [isDimmed]);

  const animatedProps = useAnimatedProps(() => {
    const d = slicePath(CX, CY, OUTER_R, INNER_R, startAngle.value, startAngle.value + sweepAngle.value);
    return { 
      d,
      opacity: opacity.value
    };
  });

  return (
    <AnimatedPath
      animatedProps={animatedProps}
      fill={color}
      onPress={onPress}
    />
  );
});

export const DonutChart = memo(({ data, total, currency, currencyLocale }: DonutChartProps) => {
  const { t } = useTranslation();
  const { colors } = useThemeColors();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const slices = useMemo(() => {
    const totalVal = data.reduce((s, d) => s + d.value, 0);
    let currentAngle = 0;
    
    return data.map((item, index) => {
      const sweep = totalVal > 0 ? (item.value / totalVal) * (360 - data.length * GAP_DEG) : 0;
      const start = currentAngle;
      currentAngle = start + sweep + GAP_DEG;
      
      return {
        ...item,
        index,
        targetStart: start,
        targetSweep: sweep,
      };
    });
  }, [data]);

  const selectedItem = selectedIndex !== null ? data[selectedIndex] : null;
  const selectedPct = selectedItem && total > 0
    ? Math.round((selectedItem.value / total) * 100)
    : null;

  if (data.length === 0) {
    return (
      <View style={{ alignItems: 'center', justifyContent: 'center', height: SIZE + 60 }}>
        <View style={{ width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View 
            entering={FadeIn.duration(300)}
            exiting={FadeOut.duration(200)}
            style={{ alignItems: 'center', paddingHorizontal: 40 }}
          >
            <PieChart size={48} color={colors.textMuted} strokeWidth={1.5} style={{ marginBottom: 16, opacity: 0.5 }} />
            <Text style={{ color: colors.textMuted, fontSize: 15, fontWeight: '600', textAlign: 'center', lineHeight: 22 }}>
              {t('noDataPeriod')}
            </Text>
          </Animated.View>
        </View>
      </View>
    );
  }

  return (
    <View style={{ alignItems: 'center', marginTop: 0, marginBottom: 4 }}>
      <View style={{ width: SIZE, height: SIZE }}>
        <Svg width={SIZE} height={SIZE}>
          <G>
            {slices.map((slice, i) => (
              <AnimatedSlice
                key={slice.id || `slice-${i}`}
                targetStart={slice.targetStart}
                targetSweep={slice.targetSweep}
                color={slice.color}
                isDimmed={selectedIndex !== null && selectedIndex !== slice.index}
                onPress={() => setSelectedIndex(prev => prev === slice.index ? null : slice.index)}
              />
            ))}
          </G>
        </Svg>

        <View
          style={{
            position: 'absolute',
            top: CY - INNER_R,
            left: CX - INNER_R,
            width: INNER_R * 2,
            height: INNER_R * 2,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: INNER_R,
          }}
          pointerEvents="none"
        >
          {selectedItem ? (
            <Animated.View entering={FadeIn.duration(200)} key={`center-${selectedItem.id || 'item'}`} style={{ alignItems: 'center' }}>
              <Text style={{ color: colors.textMuted, fontSize: 13, textAlign: 'center' }} numberOfLines={1}>
                {selectedItem.text}
              </Text>
              <Text style={{ color: colors.text, fontSize: 34, fontWeight: '700', textAlign: 'center' }}>
                {selectedPct}%
              </Text>
              <Text style={{ color: colors.textMuted, fontSize: 14, textAlign: 'center' }} numberOfLines={1}>
                {formatCurrency(selectedItem.value, currency, currencyLocale)}
              </Text>
            </Animated.View>
          ) : (
            <Animated.View key="center-total" entering={FadeIn.duration(200)} style={{ alignItems: 'center' }}>
              <Text style={{ color: colors.textMuted, fontSize: 13, letterSpacing: 1, textTransform: 'uppercase' }}>
                {t('total')}
              </Text>
              <Text style={{ color: colors.text, fontSize: 22, fontWeight: '700', textAlign: 'center', marginTop: 2 }} numberOfLines={2}>
                {formatCurrency(total, currency, currencyLocale)}
              </Text>
            </Animated.View>
          )}
        </View>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 8, paddingHorizontal: 8 }}>
        {data.map((item, index) => {
          const isSelected = selectedIndex === index;
          return (
            <TouchableOpacity
              key={item.id || `legend-${index}`}
              onPress={() => setSelectedIndex(prev => prev === index ? null : index)}
              style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: 8, marginBottom: 6, opacity: selectedIndex === null || isSelected ? 1 : 0.4 }}
            >
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: item.color }} />
              <Text style={{ color: colors.textMuted, fontSize: 14, marginLeft: 6 }}>
                {item.text}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
});
