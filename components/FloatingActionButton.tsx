import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { StockifyColors, Shadows } from '@/constants/StockifyTheme';

interface FABProps {
  onPress: () => void;
}

export function FloatingActionButton({ onPress }: FABProps) {
  return (
    <TouchableOpacity
      style={styles.fab}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text style={styles.fabIcon}>+</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: 80,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: StockifyColors.primary.DEFAULT,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.xl,
    elevation: 8,
  },
  fabIcon: {
    fontSize: 32,
    color: '#FFFFFF',
    fontWeight: 'bold',
    lineHeight: 32,
  },
});
