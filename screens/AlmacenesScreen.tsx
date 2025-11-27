import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/contexts/ThemeContext';
import { useAlmacenes } from '@/hooks/useAlmacenes';
import { StockifyColors, Shadows, getThemeColors } from '@/constants/StockifyTheme';
import { FloatingActionButton } from '@/components/FloatingActionButton';
import { router } from 'expo-router';

export default function AlmacenesScreen() {
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === 'dark';
  const colors = getThemeColors(isDark);
  const { data: almacenes, isLoading, refetch } = useAlmacenes();
  
  const [refreshing, setRefreshing] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderAlmacen = ({ item }: { item: any }) => (
    <TouchableOpacity
      activeOpacity={0.7}
      style={[styles.almacenCard, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <LinearGradient
        colors={item.activo ? ['#6C5CE7', '#5F3DC4'] : ['#95A5A6', '#7F8C8D']}
        style={styles.almacenIcon}
      >
        <Text style={styles.almacenIconText}>🏢</Text>
      </LinearGradient>

      <View style={styles.almacenInfo}>
        <View style={styles.almacenHeader}>
          <Text style={[styles.almacenName, { color: colors.text.primary }]} numberOfLines={1}>
            {item.nombre}
          </Text>
          <View style={[
            styles.statusBadge,
            { backgroundColor: item.activo ? StockifyColors.success.light : '#F3F4F6' }
          ]}>
            <Text style={[
              styles.statusBadgeText,
              { color: item.activo ? StockifyColors.success.DEFAULT : '#6B7280' }
            ]}>
              {item.activo ? 'Activo' : 'Inactivo'}
            </Text>
          </View>
        </View>

        {item.ubicacion && (
          <View style={styles.almacenMeta}>
            <Text style={styles.metaIcon}>📍</Text>
            <Text style={[styles.metaText, { color: colors.text.secondary }]} numberOfLines={1}>
              {item.ubicacion}
            </Text>
          </View>
        )}

        {item.responsable && (
          <View style={styles.almacenMeta}>
            <Text style={styles.metaIcon}>👤</Text>
            <Text style={[styles.metaText, { color: colors.text.secondary }]} numberOfLines={1}>
              {item.responsable}
            </Text>
          </View>
        )}

        {item.capacidadMaxima && (
          <View style={styles.almacenMeta}>
            <Text style={styles.metaIcon}>📊</Text>
            <Text style={[styles.metaText, { color: colors.text.secondary }]}>
              Capacidad: {item.capacidadMaxima}
            </Text>
          </View>
        )}
      </View>

      <Text style={[styles.almacenArrow, { color: colors.text.secondary }]}>›</Text>
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: colors.text.primary }}>Cargando almacenes...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={almacenes}
        renderItem={renderAlmacen}
        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={StockifyColors.primary.DEFAULT}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🏢</Text>
            <Text style={[styles.emptyText, { color: colors.text.primary }]}>
              No hay almacenes
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.text.secondary }]}>
              Presiona + para agregar uno nuevo
            </Text>
          </View>
        }
      />

      <FloatingActionButton onPress={() => router.push('/(tabs)/almacen-form')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  almacenCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    ...Shadows.medium,
  },
  almacenIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  almacenIconText: {
    fontSize: 26,
  },
  almacenInfo: {
    flex: 1,
  },
  almacenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  almacenName: {
    fontSize: 17,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  almacenMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  metaIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  metaText: {
    fontSize: 14,
    flex: 1,
  },
  almacenArrow: {
    fontSize: 28,
    fontWeight: '200',
    marginLeft: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 15,
  },
});
