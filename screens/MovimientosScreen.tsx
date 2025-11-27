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
import { useMovimientos } from '@/hooks/useMovimientos';
import { StockifyColors, Shadows, getThemeColors } from '@/constants/StockifyTheme';
import { router } from 'expo-router';

export default function MovimientosScreen() {
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === 'dark';
  const colors = getThemeColors(isDark);
  const { data: movimientos, isLoading, refetch } = useMovimientos();
  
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

  const getTipoColor = (tipo: string): [string, string] => {
    switch (tipo?.toUpperCase()) {
      case 'ENTRADA':
      case 'COMPRA':
        return ['#10B981', '#059669'];
      case 'SALIDA':
      case 'VENTA':
        return ['#EF4444', '#DC2626'];
      case 'AJUSTE':
        return ['#F59E0B', '#D97706'];
      case 'TRANSFERENCIA':
        return ['#3B82F6', '#2563EB'];
      default:
        return ['#6B7280', '#4B5563'];
    }
  };

  const getTipoIcon = (tipo: string) => {
    switch (tipo?.toUpperCase()) {
      case 'ENTRADA':
      case 'COMPRA':
        return '📥';
      case 'SALIDA':
      case 'VENTA':
        return '📤';
      case 'AJUSTE':
        return '⚖️';
      case 'TRANSFERENCIA':
        return '🔄';
      default:
        return '📊';
    }
  };

  const renderMovimiento = ({ item }: { item: any }) => (
    <TouchableOpacity
      activeOpacity={0.7}
      style={[
        styles.movimientoCard,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: item.anulado ? 0.5 : 1,
        },
      ]}
    >
      <LinearGradient
        colors={getTipoColor(item.tipoMovimiento)}
        style={styles.movimientoIcon}
      >
        <Text style={styles.movimientoIconText}>
          {getTipoIcon(item.tipoMovimiento)}
        </Text>
      </LinearGradient>

      <View style={styles.movimientoInfo}>
        <View style={styles.movimientoHeader}>
          <Text style={[styles.movimientoTipo, { color: colors.text.primary }]}>
            {item.tipoMovimiento}
          </Text>
          {item.anulado && (
            <View style={[styles.anuladoBadge, { backgroundColor: '#FEE2E2' }]}>
              <Text style={[styles.anuladoBadgeText, { color: '#DC2626' }]}>
                Anulado
              </Text>
            </View>
          )}
        </View>

        <Text style={[styles.movimientoCantidad, { color: colors.text.secondary }]}>
          Cantidad: {item.cantidad} unidades
        </Text>

        {item.observacion && (
          <Text style={[styles.movimientoObs, { color: colors.text.secondary }]} numberOfLines={2}>
            {item.observacion}
          </Text>
        )}

        <View style={styles.movimientoMeta}>
          <Text style={[styles.metaText, { color: colors.text.secondary }]}>
            📅 {item.fechaMovimiento ? new Date(item.fechaMovimiento).toLocaleDateString('es-ES') : 'N/A'}
          </Text>
          {item.origen && (
            <Text style={[styles.metaText, { color: colors.text.secondary }]}>
              📍 {item.origen}
            </Text>
          )}
        </View>
      </View>

      <View style={styles.movimientoValue}>
        <Text style={[styles.movimientoCosto, { color: StockifyColors.success.DEFAULT }]}>
          ${(item.costoUnitario * item.cantidad).toFixed(2)}
        </Text>
        <Text style={[styles.movimientoArrow, { color: colors.text.secondary }]}>›</Text>
      </View>
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: colors.text.primary }}>Cargando movimientos...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={movimientos}
        renderItem={renderMovimiento}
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
            <Text style={styles.emptyIcon}>📊</Text>
            <Text style={[styles.emptyText, { color: colors.text.primary }]}>
              No hay movimientos
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.text.secondary }]}>
              Los movimientos aparecerán aquí
            </Text>
          </View>
        }
      />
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
  movimientoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    ...Shadows.medium,
  },
  movimientoIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  movimientoIconText: {
    fontSize: 26,
  },
  movimientoInfo: {
    flex: 1,
  },
  movimientoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  movimientoTipo: {
    fontSize: 17,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  anuladoBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  anuladoBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  movimientoCantidad: {
    fontSize: 14,
    marginBottom: 4,
  },
  movimientoObs: {
    fontSize: 13,
    marginBottom: 8,
    fontStyle: 'italic',
  },
  movimientoMeta: {
    gap: 4,
  },
  metaText: {
    fontSize: 12,
  },
  movimientoValue: {
    alignItems: 'flex-end',
    marginLeft: 12,
  },
  movimientoCosto: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  movimientoArrow: {
    fontSize: 28,
    fontWeight: '200',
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
