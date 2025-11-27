import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { router } from 'expo-router';
import { StockifyLogo } from '@/components/StockifyLogo';
import { getThemeColors, BorderRadius, Shadows } from '@/constants/StockifyTheme';

export default function LoginScreen() {
  const { login } = useAuth();
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === 'dark';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    setSubmitting(true);
    console.log('[LoginScreen] Attempting login with:', email);
    try {
      await login({ email, password });
      console.log('[LoginScreen] Login successful, redirecting to tabs');
      router.replace('/(tabs)');
    } catch (err: any) {
      console.error('[LoginScreen] Login error:', err);
      const errorMsg = err?.response?.data?.message || err?.message || 'Error al iniciar sesión';
      console.error('[LoginScreen] Error message:', errorMsg);
      Alert.alert(
        'Error de Inicio de Sesión', 
        errorMsg + '\n\nVerifica tu conexión a internet y que el servidor esté disponible.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const styles = getStyles(isDark);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <StockifyLogo width={120} height={120} style={styles.logo} />
            <Text style={styles.title}>Stockify</Text>
            <Text style={styles.subtitle}>Sistema de gestión de inventario</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.formTitle}>Iniciar sesión</Text>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Correo electrónico</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="usuario@ejemplo.com"
                placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Contraseña</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
                secureTextEntry
                autoComplete="password"
              />
            </View>

            <TouchableOpacity
              style={[styles.button, submitting && styles.buttonDisabled]}
              onPress={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Ingresar</Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>© 2025 Stockify. Todos los derechos reservados.</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const getStyles = (isDark: boolean) => {
  const colors = getThemeColors(isDark);
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: 16,
    },
    content: {
      maxWidth: 400,
      width: '100%',
      alignSelf: 'center',
    },
    header: {
      alignItems: 'center',
      marginBottom: 32,
    },
    logo: {
      marginBottom: 16,
    },
    title: {
      fontSize: 32,
      fontWeight: 'bold',
      color: colors.text.primary,
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 16,
      color: colors.text.secondary,
    },
    form: {
      backgroundColor: colors.card,
      borderRadius: BorderRadius.large,
      padding: 24,
      ...Shadows.large,
    },
    formTitle: {
      fontSize: 20,
      fontWeight: '600',
      color: colors.text.primary,
      textAlign: 'center',
      marginBottom: 24,
    },
    inputContainer: {
      marginBottom: 16,
    },
    label: {
      fontSize: 14,
      fontWeight: '500',
      color: colors.text.secondary,
      marginBottom: 8,
    },
    input: {
      backgroundColor: isDark ? colors.background : '#FFFFFF',
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: BorderRadius.medium,
      padding: 12,
      fontSize: 16,
      color: colors.text.primary,
    },
    button: {
      backgroundColor: colors.primary,
      borderRadius: BorderRadius.medium,
      padding: 14,
      alignItems: 'center',
      marginTop: 8,
    },
    buttonDisabled: {
      opacity: 0.6,
    },
    buttonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
    footer: {
      marginTop: 32,
      alignItems: 'center',
    },
    footerText: {
      fontSize: 12,
      color: colors.text.muted,
    },
  });
};
