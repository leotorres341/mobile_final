import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useLotes } from '@/hooks/useLotes';
import { useTheme } from '@/contexts/ThemeContext';
import { getThemeColors, StockifyColors, Shadows } from '@/constants/StockifyTheme';
import { FloatingActionButton } from '@/components/FloatingActionButton';

export default function LotesScreen() {
  const { data: lotes, isLoading, refetch } = useLotes();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const colors = getThemeColors(isDark);
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const getEstadoColor = (estado: string): [string, string] => {
    switch (estado) {
      case 'ACTIVO':
        return ['#10B981', '#059669'];
      case 'AGOTADO':
        return ['#F59E0B', '#D97706'];
      case 'VENCIDO':
        return ['#EF4444', '#DC2626'];
      default:
        return ['#6B7280', '#4B5563'];
    }
  };

  const getEstadoText = (estado: string) => {
    const estados: { [key: string]: string } = {
      ACTIVO: '✓ Activo',
      AGOTADO: '⚠️ Agotado',
      VENCIDO: '✕ Vencido',
    };
    return estados[estado] || estado;
  };

  const filteredLotes = lotes?.filter((lote: any) =>
    lote.codigoLote?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lote.producto?.nombre?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderLoteCard = ({ item }: { item: any }) => {
    const gradientColors = getEstadoColor(item.estado);
    const porcentajeDisponible = item.cantidadInicial > 0
      ? (item.cantidadDisponible / item.cantidadInicial) * 100
      : 0;

    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.card }]}
        activeOpacity={0.7}
      >
        {/* Header con código y estado */}
        <View style={styles.cardHeader}>
          <View style={styles.headerLeft}>
            <LinearGradient
              colors={gradientColors}
              style={styles.iconContainer}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.iconEmoji}>📦</Text>
            </LinearGradient>
            <View style={styles.headerInfo}>
              <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
                {item.codigoLote}
              </Text>
              <Text style={[styles.cardSubtitle, { color: colors.text.secondary }]}>
                {item.producto?.nombre || 'Sin producto'}
              </Text>
            </View>
          </View>
          <View style={[styles.badge, { backgroundColor: gradientColors[0] + '20' }]}>
            <Text style={[styles.badgeText, { color: gradientColors[0] }]}>
              {getEstadoText(item.estado)}
            </Text>
          </View>
        </View>

        {/* Barra de progreso */}
        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={[styles.progressLabel, { color: colors.text.secondary }]}>
              Disponibilidad
            </Text>
            <Text style={[styles.progressValue, { color: colors.text.primary }]}>
              {item.cantidadDisponible} / {item.cantidadInicial} {item.producto?.unidadMedida || ''}
            </Text>
          </View>
          <View style={[styles.progressBarBg, { backgroundColor: colors.border }]}>
            <LinearGradient
              colors={gradientColors}
              style={[styles.progressBarFill, { width: `${porcentajeDisponible}%` }]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            />
          </View>
          <Text style={[styles.progressPercent, { color: colors.text.secondary }]}>
            {porcentajeDisponible.toFixed(1)}% disponible
          </Text>
        </View>

        {/* Información adicional */}
        <View style={styles.metaContainer}>
          <View style={styles.metaRow}>
            <Text style={styles.metaIcon}>🏢</Text>
            <Text style={[styles.metaLabel, { color: colors.text.secondary }]}>
              Almacén:
            </Text>
            <Text style={[styles.metaValue, { color: colors.text.primary }]}>
              {item.almacen?.nombre || 'N/A'}
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaIcon}>📅</Text>
            <Text style={[styles.metaLabel, { color: colors.text.secondary }]}>
              Vencimiento:
            </Text>
            <Text style={[styles.metaValue, { color: colors.text.primary }]}>
              {item.fechaVencimiento
                ? new Date(item.fechaVencimiento).toLocaleDateString('es-ES')
                : 'Sin fecha'}
            </Text>
          </View>
          {item.costoUnitario && (
            <View style={styles.metaRow}>
              <Text style={styles.metaIcon}>💰</Text>
              <Text style={[styles.metaLabel, { color: colors.text.secondary }]}>
                Costo unitario:
              </Text>
              <Text style={[styles.metaValue, { color: StockifyColors.success.DEFAULT }]}>
                ${item.costoUnitario.toFixed(2)}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={StockifyColors.primary.DEFAULT} />
        <Text style={[styles.loadingText, { color: colors.text.secondary }]}>
          Cargando lotes...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Barra de búsqueda */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={[styles.searchInput, { color: colors.text.primary, backgroundColor: colors.card }]}
          placeholder="Buscar lote o producto..."
          placeholderTextColor={colors.text.secondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <FlatList
        data={filteredLotes}
        renderItem={renderLoteCard}
        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={StockifyColors.primary.DEFAULT}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>📦</Text>
            <Text style={[styles.emptyText, { color: colors.text.primary }]}>
              No hay lotes registrados
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.text.secondary }]}>
              Presiona + para agregar uno nuevo
            </Text>
          </View>
        }
      />

      <FloatingActionButton onPress={() => router.push('/(tabs)/lote-form')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    gap: 12,
  },
  searchIcon: {
    fontSize: 20,
  },
  searchInput: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    ...Shadows.small,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    ...Shadows.medium,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconEmoji: {
    fontSize: 28,
  },
  headerInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  cardSubtitle: {
    fontSize: 14,
    lineHeight: 18,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '600',
  },
  progressSection: {
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  progressValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressBarBg: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressPercent: {
    fontSize: 12,
    textAlign: 'right',
  },
  metaContainer: {
    gap: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaIcon: {
    fontSize: 16,
  },
  metaLabel: {
    fontSize: 13,
  },
  metaValue: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
  },
});
