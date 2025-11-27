import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Animated as RNAnimated,
  TouchableOpacity,
} from 'react-native';
import Animated, {
  FadeInDown,
  SlideInRight,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useProductos } from '@/hooks/useProductos';
import { useAlertasPendientes, useLotesPorVencer, useMovimientosDelDia } from '@/hooks/useDashboard';
import { StockifyColors, Shadows, getThemeColors } from '@/constants/StockifyTheme';
import { router } from 'expo-router';

export default function DashboardScreen() {
  const { user } = useAuth();
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === 'dark';
  const colors = getThemeColors(isDark);

  const { data: productos } = useProductos();
  const { data: alertas } = useAlertasPendientes();
  const { data: lotesPorVencer } = useLotesPorVencer();
  const { data: movimientosDia } = useMovimientosDelDia();

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const totalProductos = productos?.length || 0;
  const productosActivos = productos?.filter((p: any) => p.activo).length || 0;
  const lotesPorVencerCount = lotesPorVencer?.length || 0;
  const movimientosDiaCount = movimientosDia?.length || 0;
  const alertasCount = alertas?.length || 0;

  // Card principal con gradiente Stockify (Indigo)
  const mainCard = {
    title: 'Total Productos',
    subtitle: 'Inventario Stockify',
    amount: totalProductos.toString(),
    unit: 'Productos',
    gradient: [StockifyColors.primary.DEFAULT, StockifyColors.secondary.DEFAULT] as const,
    stats: [
      { 
        label: 'Activos', 
        value: productosActivos, 
        trend: `${Math.round((productosActivos / Math.max(totalProductos, 1)) * 100)}%` 
      },
      { 
        label: 'Alertas', 
        value: alertasCount, 
        trend: lotesPorVencerCount > 0 ? `${lotesPorVencerCount} lotes` : 'OK' 
      },
    ],
  };

  // Mini cards con paleta Stockify
  const miniCards = [
    {
      id: 'almacenes',
      title: 'Almacenes',
      subtitle: '5 ubicaciones',
      gradient: [StockifyColors.secondary.DEFAULT, StockifyColors.secondary.dark] as const,
      label: 'Locations',
      route: '/(tabs)/almacenes',
    },
    {
      id: 'lotes',
      title: 'Lotes',
      subtitle: `${lotesPorVencerCount} por vencer`,
      gradient: [StockifyColors.accent.DEFAULT, StockifyColors.accent.dark] as const,
      label: 'Batches',
      route: '/(tabs)/lotes',
    },
  ];

  // Actions con íconos Ionicons
  const quickActions = [
    {
      id: 'entrada',
      title: 'Entrada',
      icon: 'arrow-down-circle' as const,
      iconBg: StockifyColors.secondary.DEFAULT,
      route: '/(tabs)/movimientos',
    },
    {
      id: 'salida',
      title: 'Salida',
      icon: 'arrow-up-circle' as const,
      iconBg: StockifyColors.destructive.DEFAULT,
      route: '/(tabs)/movimientos',
    },
    {
      id: 'productos',
      title: 'Productos',
      icon: 'cube' as const,
      iconBg: StockifyColors.primary.DEFAULT,
      route: '/(tabs)/productos',
    },
    {
      id: 'reportes',
      title: 'Reportes',
      icon: 'stats-chart' as const,
      iconBg: StockifyColors.accent.DEFAULT,
      route: '/(tabs)/reportes',
    },
  ];

  // Actividad reciente del inventario
  const recentActivity = [
    {
      id: 1,
      title: 'Entrada de Mercancía',
      subtitle: 'Almacén Principal',
      amount: '+125 items',
      date: 'Hoy',
      icon: 'arrow-down' as const,
      iconBg: StockifyColors.secondary.DEFAULT,
      positive: true,
    },
    {
      id: 2,
      title: 'Salida a Producción',
      subtitle: 'Cocina Central',
      amount: '-45 items',
      date: 'Hace 2h',
      icon: 'arrow-up' as const,
      iconBg: StockifyColors.destructive.DEFAULT,
      positive: false,
    },
    {
      id: 3,
      title: 'Ajuste de Inventario',
      subtitle: 'Corrección manual',
      amount: '+12 items',
      date: 'Ayer',
      icon: 'swap-horizontal' as const,
      iconBg: StockifyColors.accent.DEFAULT,
      positive: true,
    },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scrollContent}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={StockifyColors.primary.DEFAULT}
        />
      }
    >
      {/* Header moderno */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.text.secondary }]}>
            Hola, {user?.nombre || 'Usuario'}! 👋
          </Text>
          <Text style={[styles.balance, { color: colors.text.primary }]}>
            Tu Inventario Hoy
          </Text>
        </View>
        <TouchableOpacity 
          style={styles.notificationButton}
          onPress={() => router.push('/(tabs)/alertas' as any)}
        >
          <Text style={styles.notificationIcon}>🔔</Text>
          {alertasCount > 0 && (
            <View style={styles.notificationBadge}>
              <Text style={styles.notificationBadgeText}>{alertasCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Main Balance Card - Tarjeta principal estilo wallet */}
      <Animated.View
        entering={FadeInDown.delay(100).duration(600).springify().damping(15)}
        style={styles.mainBalanceCard}
      >
        <LinearGradient
          colors={mainCard.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.balanceGradient}
        >
          <View style={styles.balanceHeader}>
            <View>
              <Text style={styles.balanceTitle}>{mainCard.title}</Text>
              <Text style={styles.balanceSubtitle}>{mainCard.subtitle}</Text>
            </View>
          </View>

          <Text style={styles.balanceAmount}>{mainCard.amount}</Text>
          <Text style={styles.balanceSubAmount}>{mainCard.unit}</Text>

          <View style={styles.balanceStats}>
            {mainCard.stats.map((stat, idx) => (
              <View key={idx} style={styles.balanceStat}>
                <View style={styles.balanceStatInfo}>
                  <Text style={styles.balanceStatLabel}>{stat.label}</Text>
                  <View style={styles.balanceStatRow}>
                    <Text style={styles.balanceStatValue}>{stat.value}</Text>
                    <Text style={styles.balanceStatTrend}>• {stat.trend}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Quick Actions - Botones circulares */}
      <Animated.View
        entering={FadeInDown.delay(200).duration(500).springify()}
        style={styles.quickActionsSection}
      >
        <Text style={[styles.sectionLabel, { color: colors.text.secondary }]}>
          ACCIONES RÁPIDAS
        </Text>
        <View style={styles.actionsGrid}>
          {quickActions.map((action, index) => (
            <Animated.View
              key={action.id}
              entering={SlideInRight.delay(300 + index * 80)
                .duration(400)
                .springify()}
            >
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => router.push(action.route as any)}
                style={styles.actionButton}
              >
                <View
                  style={[styles.actionCircle, { backgroundColor: action.iconBg }]}
                >
                  <Ionicons name={action.icon} size={28} color="#FFFFFF" />
                </View>
                <Text style={[styles.actionButtonLabel, { color: colors.text.primary }]}>
                  {action.title}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>
      </Animated.View>

      {/* Mini Cards Grid - Almacenes y Lotes */}
      <Animated.View
        entering={FadeInDown.delay(400).duration(500).springify()}
        style={styles.miniCardsSection}
      >
        <Text style={[styles.sectionLabel, { color: colors.text.secondary }]}>
          GESTIÓN
        </Text>
        <View style={styles.miniCardsGrid}>
          {miniCards.map((card, index) => (
            <Animated.View
              key={card.id}
              entering={FadeInDown.delay(500 + index * 100)
                .duration(500)
                .springify()}
              style={styles.miniCard}
            >
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.push(card.route as any)}
              >
                <LinearGradient
                  colors={card.gradient}
                  style={styles.miniCardGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Text style={styles.miniCardTitle}>{card.title}</Text>
                  <Text style={styles.miniCardSubtitle}>{card.subtitle}</Text>
                  <Text style={styles.miniCardLabel}>{card.label}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>
      </Animated.View>

      {/* Recent Activity List */}
      <Animated.View
        entering={FadeInDown.delay(600).duration(500).springify()}
        style={styles.transactionsSection}
      >
        <View style={styles.transactionsHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
            Actividad Reciente
          </Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/movimientos' as any)}>
            <Text style={[styles.seeAllButton, { color: StockifyColors.primary.DEFAULT }]}>
              Ver Todo
            </Text>
          </TouchableOpacity>
        </View>

        {recentActivity.map((transaction, index) => (
          <Animated.View
            key={transaction.id}
            entering={FadeInDown.delay(700 + index * 80)
              .duration(400)
              .springify()}
          >
            <TouchableOpacity
              style={[styles.transactionItem, { backgroundColor: colors.card }]}
              activeOpacity={0.7}
            >
              <View style={[styles.transactionIcon, { backgroundColor: transaction.iconBg + '20' }]}>
                <Ionicons name={transaction.icon} size={20} color={transaction.iconBg} />
              </View>
              <View style={styles.transactionInfo}>
                <Text style={[styles.transactionTitle, { color: colors.text.primary }]}>
                  {transaction.title}
                </Text>
                <Text style={[styles.transactionSubtitle, { color: colors.text.secondary }]}>
                  {transaction.subtitle}
                </Text>
              </View>
              <View style={styles.transactionRight}>
                <Text
                  style={[
                    styles.transactionAmount,
                    {
                      color: transaction.positive
                        ? StockifyColors.success.DEFAULT
                        : colors.text.primary,
                    },
                  ]}
                >
                  {transaction.amount}
                </Text>
                <Text style={[styles.transactionDate, { color: colors.text.secondary }]}>
                  {transaction.date}
                </Text>
              </View>
            </TouchableOpacity>
          </Animated.View>
        ))}
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
  },
  greeting: {
    fontSize: 16,
    marginBottom: 6,
  },
  balance: {
    fontSize: 28,
    fontWeight: 'bold',
    letterSpacing: -0.5,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(79, 70, 229, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationIcon: {
    fontSize: 20,
  },
  notificationBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#FF6B6B',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
  },
  notificationBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  mainBalanceCard: {
    marginHorizontal: 20,
    marginBottom: 28,
    borderRadius: 24,
    overflow: 'hidden',
    ...Shadows.xl,
  },
  balanceGradient: {
    padding: 24,
    minHeight: 200,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 32,
  },
  balanceTitle: {
    fontSize: 15,
    color: '#FFFFFF',
    opacity: 0.9,
    marginBottom: 4,
    fontWeight: '500',
  },
  balanceSubtitle: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.7,
  },
  balanceChip: {
    fontSize: 32,
  },
  balanceAmount: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: -1.5,
    marginBottom: 4,
  },
  balanceSubAmount: {
    fontSize: 15,
    color: '#FFFFFF',
    opacity: 0.85,
    marginBottom: 24,
  },
  balanceStats: {
    flexDirection: 'row',
    gap: 12,
  },
  balanceStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    flex: 1,
  },
  balanceStatIcon: {
    fontSize: 18,
  },
  balanceStatInfo: {
    flex: 1,
  },
  balanceStatLabel: {
    fontSize: 11,
    color: '#FFFFFF',
    opacity: 0.85,
    marginBottom: 2,
  },
  balanceStatRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  balanceStatValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  balanceStatTrend: {
    fontSize: 11,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  quickActionsSection: {
    marginBottom: 28,
    paddingHorizontal: 20,
  },
  sectionLabel: {
    fontSize: 13,
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  actionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    alignItems: 'center',
    gap: 10,
  },
  actionCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.medium,
  },
  actionButtonLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  miniCardsSection: {
    marginBottom: 28,
    paddingHorizontal: 20,
  },
  miniCardsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  miniCard: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
    ...Shadows.medium,
  },
  miniCardGradient: {
    padding: 18,
    minHeight: 160,
    justifyContent: 'space-between',
  },
  miniCardValue: {
    fontSize: 32,
    marginBottom: 8,
  },
  miniCardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  miniCardSubtitle: {
    fontSize: 13,
    color: '#FFFFFF',
    opacity: 0.9,
    marginBottom: 8,
  },
  miniCardLabel: {
    fontSize: 11,
    color: '#FFFFFF',
    opacity: 0.8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  transactionsSection: {
    paddingHorizontal: 20,
  },
  transactionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: -0.3,
  },
  seeAllButton: {
    fontSize: 14,
    fontWeight: '600',
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 10,
    ...Shadows.small,
  },
  transactionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 3,
  },
  transactionSubtitle: {
    fontSize: 13,
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 3,
  },
  transactionDate: {
    fontSize: 12,
  },
});
