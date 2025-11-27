import { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';

export default function Index() {
  const { isAuthenticated, initialized } = useAuth();
  const [hasNavigated, setHasNavigated] = useState(false);

  useEffect(() => {
    console.log('[Index] Mounted - Auth state:', { initialized, isAuthenticated });
    
    // Si ya navegamos, no hacer nada más
    if (hasNavigated) return;

    // Navegar después de un pequeño delay para asegurar que todo esté listo
    const timer = setTimeout(() => {
      console.log('[Index] Timer fired - navigating...');
      setHasNavigated(true);
      
      if (!initialized) {
        console.log('[Index] Not initialized yet, going to login anyway');
        router.replace('/login');
        return;
      }
      
      if (isAuthenticated) {
        console.log('[Index] User authenticated, going to tabs');
        router.replace('/(tabs)');
      } else {
        console.log('[Index] User not authenticated, going to login');
        router.replace('/login');
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [initialized, isAuthenticated, hasNavigated]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#1A3A52" />
      <Text style={styles.text}>
        Cargando Stockify...
      </Text>
      <Text style={[styles.text, { fontSize: 12, marginTop: 8 }]}>
        {!initialized ? '⏳ Inicializando' : '✓ Listo'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  text: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
});
