import React, { useState, useCallback } from 'react';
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
import Animated, {
  FadeInDown,
  FadeInUp,
  Layout,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useProductosInfinite } from '@/hooks/useProductos';
import { useTheme } from '@/contexts/ThemeContext';
import { getThemeColors, StockifyColors, Shadows } from '@/constants/StockifyTheme';
import { FloatingActionButton } from '@/components/FloatingActionButton';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export default function ProductosScreen() {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    refetch,
  } = useProductosInfinite(20);
  
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === 'dark';
  const colors = getThemeColors(isDark);
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Flatear las páginas en un solo array
  const productos = data?.pages.flatMap((page) => page) ?? [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const filteredProductos = productos?.filter((producto: any) =>
    producto.nombre?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    producto.descripcion?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStockStatus = (producto: any): [string, string] => {
    if (producto.stockActual <= 0) {
      return ['#EF4444', '#DC2626']; // Rojo - Sin stock
    } else if (producto.stockActual < producto.stockMinimo) {
      return ['#F59E0B', '#D97706']; // Naranja - Stock bajo
    }
    return ['#4ECDC4', '#44A08D']; // Teal - Stock normal
  };

  const renderProductoCard = ({ item, index }: { item: any; index: number }) => {
    const gradientColors = getStockStatus(item);

    return (
      <AnimatedTouchable
        entering={FadeInDown.delay(index * 50)
          .duration(400)
          .springify()
          .damping(15)}
        layout={Layout.springify().damping(17)}
        style={[styles.card, { backgroundColor: colors.card }]}
        activeOpacity={0.85}
        onPress={() => router.push(`/(tabs)/producto-form?id=${item.id}`)}
      >
        <View style={styles.cardContent}>
          {/* Icono circular con gradiente */}
          <LinearGradient
            colors={gradientColors}
            style={styles.iconContainer}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.iconEmoji}>📦</Text>
          </LinearGradient>

          {/* Información del producto */}
          <View style={styles.info}>
            <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
              {item.nombre}
            </Text>
            {item.descripcion && (
              <Text style={[styles.cardSubtitle, { color: colors.text.secondary }]} numberOfLines={1}>
                {item.descripcion}
              </Text>
            )}
            <View style={styles.metaRow}>
              <Text style={[styles.stockText, { color: colors.text.secondary }]}>
                Stock: <Text style={{ fontWeight: '600', color: colors.text.primary }}>
                  {item.stockActual} {item.unidadMedida}
                </Text>
              </Text>
              {item.stockMinimo && (
                <Text style={[styles.stockText, { color: colors.text.secondary }]}>
                  {' • '}Mín: <Text style={{ fontWeight: '600' }}>{item.stockMinimo}</Text>
                </Text>
              )}
            </View>
          </View>

          {/* Precio y flecha */}
          <View style={styles.rightSection}>
            {item.precio && (
              <Text style={[styles.price, { color: StockifyColors.success.DEFAULT }]}>
                ${item.precio.toFixed(2)}
              </Text>
            )}
            <Text style={[styles.arrow, { color: colors.text.secondary }]}>›</Text>
          </View>
        </View>
      </AnimatedTouchable>
    );
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={StockifyColors.primary.DEFAULT} />
        <Text style={[styles.loadingText, { color: colors.text.secondary }]}>
          Cargando productos...
        </Text>
      </View>
    );
  }

  const renderFooter = () => {
    if (!isFetchingNextPage) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={StockifyColors.primary.DEFAULT} />
        <Text style={[styles.footerText, { color: colors.text.secondary }]}>
          Cargando más productos...
        </Text>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Barra de búsqueda con animación */}
      <Animated.View
        entering={FadeInUp.duration(400).springify()}
        style={styles.searchContainer}
      >
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={[styles.searchInput, { color: colors.text.primary, backgroundColor: colors.card }]}
          placeholder="Buscar productos..."
          placeholderTextColor={colors.text.secondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </Animated.View>

      <FlatList
        data={filteredProductos}
        renderItem={renderProductoCard}
        keyExtractor={(item, index) => item.id?.toString() || `producto-${index}`}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={StockifyColors.primary.DEFAULT}
          />
        }
        ListFooterComponent={renderFooter}
        ListEmptyComponent={
          <Animated.View
            entering={FadeInUp.delay(200).duration(600).springify()}
            style={styles.emptyContainer}
          >
            <Text style={styles.emptyEmoji}>📦</Text>
            <Text style={[styles.emptyText, { color: colors.text.primary }]}>
              No hay productos registrados
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.text.secondary }]}>
              Presiona + para agregar uno nuevo
            </Text>
          </Animated.View>
        }
      />

      <FloatingActionButton onPress={() => router.push('/(tabs)/producto-form')} />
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
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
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
  info: {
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
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stockText: {
    fontSize: 13,
  },
  rightSection: {
    alignItems: 'flex-end',
    gap: 4,
  },
  price: {
    fontSize: 17,
    fontWeight: '700',
  },
  arrow: {
    fontSize: 24,
    fontWeight: '300',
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
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
    gap: 8,
  },
  footerText: {
    fontSize: 14,
  },
});
