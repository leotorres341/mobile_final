import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';

export default function RecetasScreen() {
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === 'dark';

  const styles = getStyles(isDark);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.placeholderCard}>
          <Text style={styles.placeholderIcon}>📖</Text>
          <Text style={styles.placeholderTitle}>Recetas</Text>
          <Text style={styles.placeholderText}>
            La pantalla de recetas estará disponible próximamente.
          </Text>
          <Text style={styles.placeholderSubtext}>
            Aquí podrás gestionar las recetas y sus ingredientes.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark ? '#111827' : '#F9FAFB',
    },
    content: {
      padding: 16,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 400,
    },
    placeholderCard: {
      backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
      borderRadius: 16,
      padding: 32,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 3,
    },
    placeholderIcon: {
      fontSize: 64,
      marginBottom: 16,
    },
    placeholderTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: isDark ? '#F9FAFB' : '#111827',
      marginBottom: 12,
    },
    placeholderText: {
      fontSize: 16,
      color: isDark ? '#9CA3AF' : '#6B7280',
      textAlign: 'center',
      marginBottom: 8,
    },
    placeholderSubtext: {
      fontSize: 14,
      color: isDark ? '#6B7280' : '#9CA3AF',
      textAlign: 'center',
    },
  });
