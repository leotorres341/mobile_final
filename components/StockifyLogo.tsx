import React from 'react';
import { Image, ImageStyle, StyleProp } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';

interface StockifyLogoProps {
  style?: StyleProp<ImageStyle>;
  width?: number;
  height?: number;
}

export function StockifyLogo({ style, width = 120, height = 120 }: StockifyLogoProps) {
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === 'dark';

  const logoSource = isDark
    ? require('@/assets/images/logo_dark.png')
    : require('@/assets/images/logo_light.png');

  return (
    <Image
      source={logoSource}
      style={[{ width, height }, style]}
      resizeMode="contain"
    />
  );
}
