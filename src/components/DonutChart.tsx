import React, { memo, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Svg, { Path, G } from 'react-native-svg';
import { useThemeColors } from '../hooks/useThemeColors';
import { formatCurrency } from '../utils/formatters';

interface DonutChartProps {
  data: { value: number; color: string; text: string }[];
  total: number;
  currency: string;
  currencyLocale: string;
}

const SIZE = 280;
const CX = SIZE / 2;
const CY = SIZE / 2;
const OUTER_R = 128;
const INNER_R = 82;
const GAP_DEG = 1.5; // small gap between slices

function polarToXY(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function slicePath(
  cx: number, cy: number,
  outerR: number, innerR: number,
  startAngle: number, endAngle: number
): string {
  const os = polarToXY(cx, cy, outerR, startAngle);
  const oe = polarToXY(cx, cy, outerR, endAngle);
  const ie = polarToXY(cx, cy, innerR, endAngle);
  const is_ = polarToXY(cx, cy, innerR, startAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return [
    `M ${os.x} ${os.y}`,
    `A ${outerR} ${outerR} 0 ${large} 1 ${oe.x} ${oe.y}`,
    `L ${ie.x} ${ie.y}`,
    `A ${innerR} ${innerR} 0 ${large} 0 ${is_.x} ${is_.y}`,
    'Z',
  ].join(' ');
}

export const DonutChart = memo(({ data, total, currency, currencyLocale }: DonutChartProps) => {
  const { colors } = useThemeColors();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const selectedItem = selectedIndex !== null ? data[selectedIndex] : null;
  const selectedPct = selectedItem && total > 0
    ? Math.round((selectedItem.value / total) * 100)
    : null;

  // Build slices
  const slices = data.length > 0 ? (() => {
    const totalVal = data.reduce((s, d) => s + d.value, 0);
    let angle = 0;
    return data.map((item, index) => {
      const sweep = (item.value / totalVal) * (360 - data.length * GAP_DEG);
      const start = angle;
      const end = angle + sweep;
      angle = end + GAP_DEG;
      const isSelected = selectedIndex === index;
      return { item, index, path: slicePath(CX, CY, OUTER_R, INNER_R, start, end), isSelected };
    });
  })() : [];

  return (
    <View style={{ alignItems: 'center', marginTop: 0, marginBottom: 4 }}>
      {/* SVG Donut */}
      <View style={{ width: SIZE, height: SIZE }}>
        <Svg width={SIZE} height={SIZE}>
          <G>
            {slices.map(({ item, index, path, isSelected }) => (
              <Path
                key={index}
                d={path}
                fill={item.color}
                opacity={selectedIndex === null || isSelected ? 1 : 0.35}
                onPress={() => setSelectedIndex(prev => prev === index ? null : index)}
              />
            ))}
          </G>
        </Svg>

        {/* Center label — absolute overlay */}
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
            <>
              <Text style={{ color: colors.textMuted, fontSize: 13, textAlign: 'center' }} numberOfLines={1}>
                {selectedItem.text}
              </Text>
              <Text style={{ color: colors.text, fontSize: 34, fontWeight: '700', lineHeight: 38 }}>
                {selectedPct}%
              </Text>
              <Text style={{ color: colors.textMuted, fontSize: 14, textAlign: 'center' }} numberOfLines={1}>
                {formatCurrency(selectedItem.value, currency, currencyLocale)}
              </Text>
            </>
          ) : (
            <>
              <Text style={{ color: colors.textMuted, fontSize: 13, letterSpacing: 1, textTransform: 'uppercase' }}>
                Total
              </Text>
              <Text style={{ color: colors.text, fontSize: 22, fontWeight: '700', textAlign: 'center', marginTop: 2 }} numberOfLines={2}>
                {formatCurrency(total, currency, currencyLocale)}
              </Text>
            </>
          )}
        </View>
      </View>

      {/* Compact inline legend */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 8, paddingHorizontal: 8 }}>
        {data.map((item, index) => {
          const isSelected = selectedIndex === index;
          return (
            <TouchableOpacity
              key={index}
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
