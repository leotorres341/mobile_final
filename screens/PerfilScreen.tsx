import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { getThemeColors, StockifyColors, Shadows, Spacing } from '@/constants/StockifyTheme';
import { apiClient } from '@/lib/axios';
import { API_ENDPOINTS } from '@/lib/endpoints';
import Toast from 'react-native-toast-message';

export default function PerfilScreen() {
  const { user, logout } = useAuth();
  const { effectiveTheme, toggleTheme } = useTheme();
  const isDark = effectiveTheme === 'dark';
  const colors = getThemeColors(isDark);
  const [uploading, setUploading] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso denegado', 'Necesitamos permisos para acceder a tu galería');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      await uploadImage(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso denegado', 'Necesitamos permisos para usar tu cámara');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      await uploadImage(result.assets[0].uri);
    }
  };

  const uploadImage = async (uri: string) => {
    if (!user?.id) {
      Alert.alert('Error', 'No se pudo identificar al usuario');
      return;
    }

    try {
      setUploading(true);
      const formData = new FormData();
      
      // El backend espera el parámetro "foto" no "avatar"
      formData.append('foto', {
        uri,
        type: 'image/jpeg',
        name: 'perfil.jpg',
      } as any);

      // Usar el endpoint correcto: POST /usuarios/{id}/foto-perfil
      const response = await apiClient.post(
        API_ENDPOINTS.USUARIO_FOTO(user.id), 
        formData, 
        {
          headers: { 
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      console.log('[Perfil] Upload response:', response.data);

      // Actualizar la imagen local
      setProfileImage(uri);
      
      Toast.show({
        type: 'success',
        text1: '✓ Foto actualizada',
        text2: 'Tu foto de perfil se ha actualizado correctamente',
        position: 'top',
        visibilityTime: 3000,
      });
    } catch (error: any) {
      console.error('Error uploading image:', error);
      const errorMsg = error.response?.data?.mensaje || error.response?.data?.message || 'No se pudo subir la imagen';
      Alert.alert('Error', errorMsg);
    } finally {
      setUploading(false);
    }
  };

  const deleteProfileImage = async () => {
    if (!user?.id) {
      Alert.alert('Error', 'No se pudo identificar al usuario');
      return;
    }

    Alert.alert(
      'Eliminar foto',
      '¿Estás seguro de eliminar tu foto de perfil?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              setUploading(true);
              
              // Usar el endpoint correcto: DELETE /usuarios/{id}/foto-perfil
              await apiClient.delete(API_ENDPOINTS.USUARIO_FOTO(user.id));

              setProfileImage(null);
              
              Toast.show({
                type: 'success',
                text1: '✓ Foto eliminada',
                text2: 'Tu foto de perfil ha sido eliminada',
                position: 'top',
                visibilityTime: 3000,
              });
            } catch (error: any) {
              console.error('Error deleting image:', error);
              const errorMsg = error.response?.data?.mensaje || 'No se pudo eliminar la imagen';
              Alert.alert('Error', errorMsg);
            } finally {
              setUploading(false);
            }
          },
        },
      ]
    );
  };

  const showImageOptions = () => {
    const options: any[] = [
      { text: 'Tomar foto', onPress: takePhoto },
      { text: 'Elegir de galería', onPress: pickImage },
    ];

    // Si ya tiene foto, agregar opción de eliminar
    if (profileImage || user?.fotoPerfilUrl) {
      options.push({ 
        text: 'Eliminar foto', 
        onPress: deleteProfileImage, 
        style: 'destructive' 
      });
    }

    options.push({ text: 'Cancelar', style: 'cancel' });

    Alert.alert(
      'Foto de perfil',
      'Elige una opción',
      options,
      { cancelable: true }
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Cerrar sesión',
      '¿Estás seguro que deseas salir?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Salir', onPress: logout, style: 'destructive' },
      ]
    );
  };

  const getRolColor = (rol: string) => {
    switch (rol?.toUpperCase()) {
      case 'ADMIN':
        return StockifyColors.destructive.DEFAULT;
      case 'SUPERVISOR':
        return StockifyColors.warning.DEFAULT;
      case 'COCINERO':
        return StockifyColors.success.DEFAULT;
      default:
        return StockifyColors.info.DEFAULT;
    }
  };

  const getInitials = (nombre: string) => {
    if (!nombre) return '?';
    const words = nombre.trim().split(' ');
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return nombre.substring(0, 2).toUpperCase();
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Header con gradiente de Stockify */}
      <LinearGradient
        colors={[StockifyColors.primary.DEFAULT, StockifyColors.secondary.DEFAULT]}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.avatarContainer}>
          {profileImage || user?.fotoPerfilUrl ? (
            <Image
              source={{ uri: profileImage || user?.fotoPerfilUrl }}
              style={styles.avatar}
            />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Text style={styles.avatarText}>
                {getInitials(user?.nombre || 'Usuario')}
              </Text>
            </View>
          )}
          <TouchableOpacity
            style={styles.cameraButton}
            onPress={showImageOptions}
            disabled={uploading}
          >
            {uploading ? (
              <ActivityIndicator size="small" color={StockifyColors.primary.DEFAULT} />
            ) : (
              <Ionicons name="camera" size={20} color={StockifyColors.primary.DEFAULT} />
            )}
          </TouchableOpacity>
        </View>
        <Text style={styles.headerName}>{user?.nombre || 'Usuario'}</Text>
        <View style={[styles.rolBadge, { backgroundColor: getRolColor(user?.rol || 'USER') }]}>
          <Text style={styles.rolText}>{user?.rol || 'Usuario'}</Text>
        </View>
      </LinearGradient>

      {/* Información del usuario */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
          Información Personal
        </Text>

        {/* Card de Email */}
        <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
          <View style={[styles.iconCircle, { backgroundColor: StockifyColors.primary.DEFAULT }]}>
            <Ionicons name="mail" size={20} color="#FFFFFF" />
          </View>
          <View style={styles.infoContent}>
            <Text style={[styles.infoLabel, { color: colors.text.secondary }]}>
              Correo Electrónico
            </Text>
            <Text style={[styles.infoValue, { color: colors.text.primary }]}>
              {user?.email || 'No disponible'}
            </Text>
          </View>
        </View>

        {/* Card de Rol */}
        <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
          <View style={[styles.iconCircle, { backgroundColor: StockifyColors.secondary.DEFAULT }]}>
            <Ionicons name="shield-checkmark" size={20} color="#FFFFFF" />
          </View>
          <View style={styles.infoContent}>
            <Text style={[styles.infoLabel, { color: colors.text.secondary }]}>
              Rol en el Sistema
            </Text>
            <Text style={[styles.infoValue, { color: colors.text.primary }]}>
              {user?.rol || 'No asignado'}
            </Text>
          </View>
        </View>

        {/* Card de ID */}
        <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
          <View style={[styles.iconCircle, { backgroundColor: StockifyColors.accent.DEFAULT }]}>
            <Ionicons name="person" size={20} color="#FFFFFF" />
          </View>
          <View style={styles.infoContent}>
            <Text style={[styles.infoLabel, { color: colors.text.secondary }]}>
              ID de Usuario
            </Text>
            <Text style={[styles.infoValue, { color: colors.text.primary }]}>
              #{user?.id || '0000'}
            </Text>
          </View>
        </View>
      </View>

      {/* Configuración */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
          Configuración
        </Text>

        {/* Toggle de tema */}
        <TouchableOpacity
          style={[styles.settingCard, { backgroundColor: colors.card }]}
          onPress={toggleTheme}
          activeOpacity={0.7}
        >
          <View style={styles.settingLeft}>
            <View style={[styles.settingIconCircle, { backgroundColor: isDark ? '#FCD34D20' : StockifyColors.primary.DEFAULT + '20' }]}>
              <Ionicons 
                name={isDark ? 'sunny' : 'moon'} 
                size={22} 
                color={isDark ? '#FCD34D' : StockifyColors.primary.DEFAULT} 
              />
            </View>
            <View>
              <Text style={[styles.settingLabel, { color: colors.text.primary }]}>
                Apariencia
              </Text>
              <Text style={[styles.settingDescription, { color: colors.text.secondary }]}>
                Tema {isDark ? 'oscuro' : 'claro'}
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
        </TouchableOpacity>

        {/* Logout */}
        <TouchableOpacity
          style={[styles.settingCard, { backgroundColor: colors.card }]}
          onPress={handleLogout}
          activeOpacity={0.7}
        >
          <View style={styles.settingLeft}>
            <View style={[styles.settingIconCircle, { backgroundColor: StockifyColors.destructive.light }]}>
              <Ionicons 
                name="log-out-outline" 
                size={22} 
                color={StockifyColors.destructive.DEFAULT} 
              />
            </View>
            <View>
              <Text style={[styles.settingLabel, { color: StockifyColors.destructive.DEFAULT }]}>
                Cerrar Sesión
              </Text>
              <Text style={[styles.settingDescription, { color: colors.text.secondary }]}>
                Salir de tu cuenta
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={StockifyColors.destructive.DEFAULT} />
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.text.secondary }]}>
          Stockify v1.0.0
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 100,
  },
  header: {
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 32,
    paddingHorizontal: Spacing.xl,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 4,
    borderColor: '#FFFFFF',
  },
  avatarPlaceholder: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 40,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: StockifyColors.primary.DEFAULT,
    ...Shadows.medium,
  },
  headerName: {
    fontSize: 26,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  rolBadge: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
  },
  rolText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  section: {
    paddingHorizontal: Spacing.xl,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 14,
    marginBottom: 12,
    gap: 14,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    marginBottom: 4,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  settingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 18,
    borderRadius: 14,
    marginBottom: 12,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  settingIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 13,
    fontWeight: '400',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  footerText: {
    fontSize: 13,
  },
});
