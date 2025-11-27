import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Animated,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/contexts/ThemeContext';
import { useAlertas, useAtenderAlerta } from '@/hooks/useAlertas';
import { StockifyColors, Shadows, getThemeColors } from '@/constants/StockifyTheme';
import { FloatingActionButton } from '@/components/FloatingActionButton';
import { router } from 'expo-router';
import Toast from 'react-native-toast-message';

export default function AlertasScreen() {
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === 'dark';
  const colors = getThemeColors(isDark);
  const { data: alertas, isLoading, refetch } = useAlertas();
  const atenderAlertaMutation = useAtenderAlerta();
  
  const [refreshing, setRefreshing] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Ordenar alertas: pendientes primero, luego por fecha descendente
  const alertasOrdenadas = React.useMemo(() => {
    if (!alertas) return [];
    return [...alertas].sort((a, b) => {
      // Primero: alertas pendientes (no atendidas) van primero
      if (a.atendido !== b.atendido) {
        return a.atendido ? 1 : -1;
      }
      
      // Segundo: ordenar por fecha descendente (más reciente primero)
      const fechaA = new Date(a.fechaAlerta || 0).getTime();
      const fechaB = new Date(b.fechaAlerta || 0).getTime();
      return fechaB - fechaA;
    });
  }, [alertas]);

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

  const handleAtenderAlerta = (alerta: any) => {
    if (alerta.atendido) {
      Toast.show({
        type: 'info',
        text1: 'ℹ️ Alerta ya atendida',
        text2: 'Esta alerta ya fue marcada como atendida',
        position: 'top',
        visibilityTime: 2000,
      });
      return;
    }

    Alert.alert(
      'Atender alerta',
      `¿Marcar esta alerta como atendida?\n\n"${alerta.mensaje || 'Sin mensaje'}"`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Marcar como atendida',
          style: 'default',
          onPress: async () => {
            try {
              await atenderAlertaMutation.mutateAsync(alerta.id);
              Toast.show({
                type: 'success',
                text1: '✓ Alerta atendida',
                text2: 'La alerta se marcó como atendida correctamente',
                position: 'top',
                visibilityTime: 3000,
              });
            } catch (error: any) {
              const errorMsg = error.response?.data?.mensaje || error.response?.data?.message || 'No se pudo atender la alerta';
              Toast.show({
                type: 'error',
                text1: 'Error',
                text2: errorMsg,
                position: 'top',
                visibilityTime: 3000,
              });
            }
          },
        },
      ]
    );
  };

  const getPrioridadColor = (prioridad: string): [string, string] => {
    switch (prioridad?.toUpperCase()) {
      case 'ALTA':
      case 'CRITICA':
        return ['#EF4444', '#DC2626'];
      case 'MEDIA':
        return ['#F59E0B', '#D97706'];
      case 'BAJA':
        return ['#10B981', '#059669'];
      default:
        return ['#6B7280', '#4B5563'];
    }
  };

  const renderAlerta = ({ item, index }: { item: any; index: number }) => {
    // Mostrar separador cuando cambiamos de pendientes a atendidas
    const prevItem = index > 0 ? alertasOrdenadas[index - 1] : null;
    const showSeparator = prevItem && !prevItem.atendido && item.atendido;

    return (
      <>
        {showSeparator && (
          <View style={styles.separadorContainer}>
            <View style={[styles.separadorLinea, { backgroundColor: colors.border }]} />
            <Text style={[styles.separadorTexto, { color: colors.text.secondary }]}>
              Alertas Atendidas
            </Text>
            <View style={[styles.separadorLinea, { backgroundColor: colors.border }]} />
          </View>
        )}
        <View
          style={[
            styles.alertaCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: item.atendido ? 0.6 : 1,
            },
          ]}
        >
      <LinearGradient
        colors={getPrioridadColor(item.prioridad)}
        style={styles.alertaIcon}
      >
        <Text style={styles.alertaIconText}>
          {item.atendido ? '✓' : '🚨'}
        </Text>
      </LinearGradient>

      <View style={styles.alertaInfo}>
        <View style={styles.alertaHeader}>
          <View style={[
            styles.prioridadBadge,
            { backgroundColor: getPrioridadColor(item.prioridad)[0] + '20' }
          ]}>
            <Text style={[
              styles.prioridadBadgeText,
              { color: getPrioridadColor(item.prioridad)[0] }
            ]}>
              {item.prioridad || 'NORMAL'}
            </Text>
          </View>
          {item.atendido && (
            <View style={[styles.atendidoBadge, { backgroundColor: StockifyColors.success.light }]}>
              <Text style={[styles.atendidoBadgeText, { color: StockifyColors.success.DEFAULT }]}>
                Atendido
              </Text>
            </View>
          )}
        </View>

        <Text style={[styles.alertaMensaje, { color: colors.text.primary }]}>
          {item.mensaje || 'Sin mensaje'}
        </Text>

        <View style={styles.alertaMeta}>
          <Text style={[styles.metaText, { color: colors.text.secondary }]}>
            📅 {item.fechaAlerta ? new Date(item.fechaAlerta).toLocaleDateString('es-ES') : 'N/A'}
          </Text>
          {item.producto && (
            <Text style={[styles.metaText, { color: colors.text.secondary }]} numberOfLines={1}>
              📦 {item.producto}
            </Text>
          )}
        </View>

        {!item.atendido && (
          <TouchableOpacity
            style={[styles.atenderButton, { backgroundColor: StockifyColors.secondary.DEFAULT }]}
            onPress={() => handleAtenderAlerta(item)}
          >
            <Text style={styles.atenderButtonText}>✓ Marcar como atendida</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={[styles.alertaArrow, { color: colors.text.secondary }]}>
        {item.atendido ? '✓' : '›'}
      </Text>
    </View>
      </>
    );
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: colors.text.primary }}>Cargando alertas...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={alertasOrdenadas}
        renderItem={renderAlerta}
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
            <Text style={styles.emptyIcon}>✅</Text>
            <Text style={[styles.emptyText, { color: colors.text.primary }]}>
              Sin alertas activas
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.text.secondary }]}>
              Todo está bajo control
            </Text>
          </View>
        }
      />

      <FloatingActionButton onPress={() => router.push('/(tabs)/alerta-form' as any)} />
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
  alertaCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    ...Shadows.medium,
  },
  alertaIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  alertaIconText: {
    fontSize: 26,
  },
  alertaInfo: {
    flex: 1,
  },
  alertaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  prioridadBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  prioridadBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  atendidoBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  atendidoBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  alertaMensaje: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 10,
  },
  alertaMeta: {
    gap: 4,
  },
  metaText: {
    fontSize: 13,
  },
  atenderButton: {
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  atenderButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  alertaArrow: {
    fontSize: 28,
    fontWeight: '200',
    marginLeft: 8,
  },
  separadorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
    paddingHorizontal: 16,
  },
  separadorLinea: {
    flex: 1,
    height: 1,
  },
  separadorTexto: {
    marginHorizontal: 12,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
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
