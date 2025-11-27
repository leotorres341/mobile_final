import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Switch,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/contexts/ThemeContext';
import { StockifyColors, getThemeColors } from '@/constants/StockifyTheme';
import { apiClient } from '@/lib/axios';
import { API_ENDPOINTS } from '@/lib/endpoints';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { useUsuarios } from '@/hooks/useUsuarios';
import * as Location from 'expo-location';
import Toast from 'react-native-toast-message';

interface AlmacenForm {
  nombre: string;
  ubicacion: string;
  capacidadMaxima: string;
  responsable: string;
}

export default function AlmacenFormScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === 'dark';
  const colors = getThemeColors(isDark);

  const { data: usuarios = [], isLoading: loadingUsuarios } = useUsuarios();
  
  // Filtrar solo supervisores
  const supervisores = usuarios.filter((user: any) => {
    console.log('[AlmacenForm] Usuario:', user);
    return user.rol?.toUpperCase() === 'SUPERVISOR';
  });
  
  console.log('[AlmacenForm] Usuarios totales:', usuarios.length);
  console.log('[AlmacenForm] Supervisores filtrados:', supervisores.length);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [form, setForm] = useState<AlmacenForm>({
    nombre: '',
    ubicacion: '',
    capacidadMaxima: '',
    responsable: '',
  });

  const isEdit = !!id;

  useEffect(() => {
    if (isEdit) {
      loadAlmacen();
    }
  }, [id]);

  const loadAlmacen = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`${API_ENDPOINTS.ALMACENES}/${id}`);
      const almacen = response.data;
      setForm({
        nombre: almacen.nombre || '',
        ubicacion: almacen.ubicacion || '',
        capacidadMaxima: almacen.capacidadMaxima?.toString() || '',
        responsable: almacen.responsable || '',
      });
    } catch (error: any) {
      Alert.alert('Error', 'No se pudo cargar el almacén');
      console.error('Error loading almacen:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = async () => {
    try {
      setLoadingLocation(true);
      
      // Solicitar permisos
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permiso denegado', 'Necesitamos acceso a tu ubicación para obtener la dirección');
        return;
      }

      // Obtener ubicación actual
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      // Geocodificación inversa (coordenadas -> dirección)
      const [address] = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      if (address) {
        const fullAddress = [
          address.street,
          address.streetNumber,
          address.district,
          address.city,
          address.region,
          address.country,
        ].filter(Boolean).join(', ');

        setForm({ ...form, ubicacion: fullAddress || 'Ubicación actual' });
        
        Toast.show({
          type: 'success',
          text1: 'Ubicación obtenida',
          text2: 'Se ha cargado tu dirección actual',
          position: 'bottom',
        });
      }
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Error', 'No se pudo obtener la ubicación actual');
    } finally {
      setLoadingLocation(false);
    }
  };

  const handleSave = async () => {
    if (!form.nombre.trim()) {
      Alert.alert('Error', 'El nombre es requerido');
      return;
    }

    try {
      setSaving(true);
      const data = {
        nombre: form.nombre.trim(),
        ubicacion: form.ubicacion.trim(),
        responsable: form.responsable.trim(),
        capacidadMaxima: parseFloat(form.capacidadMaxima) || 0,
      };

      if (isEdit) {
        await apiClient.put(`${API_ENDPOINTS.ALMACENES}/${id}`, data);
        Toast.show({
          type: 'success',
          text1: '✓ Almacén actualizado',
          text2: 'Los cambios se guardaron correctamente',
          position: 'top',
          visibilityTime: 3000,
        });
      } else {
        await apiClient.post(API_ENDPOINTS.ALMACENES, data);
        Toast.show({
          type: 'success',
          text1: '✓ Almacén creado',
          text2: 'El almacén se registró exitosamente',
          position: 'top',
          visibilityTime: 3000,
        });
      }

      setTimeout(() => router.back(), 500);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'No se pudo guardar el almacén');
      console.error('Error saving almacen:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading || loadingUsuarios) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={StockifyColors.primary.DEFAULT} />
        <Text style={{ color: colors.text.secondary, marginTop: 10 }}>
          Cargando {loading ? 'almacén' : 'usuarios'}...
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.flex}
    >
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={[styles.title, { color: colors.text.primary }]}>
          {isEdit ? 'Editar Almacén' : 'Nuevo Almacén'}
        </Text>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text.secondary }]}>
              Nombre <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text.primary, borderColor: colors.border }]}
              value={form.nombre}
              onChangeText={(text) => setForm({ ...form, nombre: text })}
              placeholder="Ej: Almacén Principal"
              placeholderTextColor={colors.text.secondary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text.secondary }]}>Ubicación</Text>
            <View style={styles.locationRow}>
              <TextInput
                style={[styles.locationInput, { backgroundColor: colors.card, color: colors.text.primary, borderColor: colors.border }]}
                value={form.ubicacion}
                onChangeText={(text) => setForm({ ...form, ubicacion: text })}
                placeholder="Ej: Av. Argentina 999, Lima"
                placeholderTextColor={colors.text.secondary}
                multiline
              />
              <TouchableOpacity
                style={[styles.gpsButton, { backgroundColor: StockifyColors.accent.DEFAULT }]}
                onPress={getCurrentLocation}
                disabled={loadingLocation}
              >
                {loadingLocation ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Ionicons name="location" size={22} color="#FFFFFF" />
                )}
              </TouchableOpacity>
            </View>
            <Text style={[styles.helperText, { color: colors.text.secondary }]}>
              Toca el botón GPS para usar tu ubicación actual
            </Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text.secondary }]}>
              Responsable (Supervisor)
            </Text>
            <View style={[styles.pickerContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="person" size={20} color={StockifyColors.secondary.DEFAULT} style={styles.pickerIcon} />
              <Picker
                selectedValue={form.responsable}
                onValueChange={(value) => {
                  console.log('[AlmacenForm] Selected supervisor:', value);
                  setForm({ ...form, responsable: value });
                }}
                style={[styles.picker, { color: colors.text.primary }]}
                dropdownIconColor={colors.text.secondary}
              >
                <Picker.Item label="Seleccionar supervisor" value="" />
                {supervisores.length === 0 && (
                  <Picker.Item label="No hay supervisores disponibles" value="" enabled={false} />
                )}
                {supervisores.map((supervisor: any) => {
                  const label = supervisor.id 
                    ? `${supervisor.nombre} (ID: ${supervisor.id})`
                    : supervisor.nombre || 'Sin nombre';
                  return (
                    <Picker.Item 
                      key={supervisor.id || Math.random()} 
                      label={label} 
                      value={supervisor.nombre || ''} 
                    />
                  );
                })}
              </Picker>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text.secondary }]}>Capacidad Máxima</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text.primary, borderColor: colors.border }]}
              value={form.capacidadMaxima}
              onChangeText={(text) => setForm({ ...form, capacidadMaxima: text })}
              placeholder="Ej: 3000"
              placeholderTextColor={colors.text.secondary}
              keyboardType="decimal-pad"
            />
          </View>
        </View>

        <View style={styles.buttonGroup}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton, { backgroundColor: colors.card }]}
            onPress={() => router.back()}
            disabled={saving}
          >
            <Text style={[styles.buttonText, { color: colors.text.primary }]}>Cancelar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.saveButton, { backgroundColor: StockifyColors.primary.DEFAULT }]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveButtonText}>Guardar</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  form: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  required: {
    color: StockifyColors.destructive.DEFAULT,
  },
  input: {
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    borderWidth: 1,
  },
  textArea: {
    minHeight: 80,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    fontSize: 16,
    borderWidth: 1,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  switchDescription: {
    fontSize: 13,
  },
  pickerContainer: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    overflow: 'hidden',
  },
  pickerIcon: {
    marginRight: 8,
  },
  picker: {
    flex: 1,
    height: 48,
  },
  locationRow: {
    flexDirection: 'row',
    gap: 8,
  },
  locationInput: {
    flex: 1,
    minHeight: 48,
    maxHeight: 80,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
  },
  gpsButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  helperText: {
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: -4,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 32,
    marginBottom: 40,
  },
  button: {
    flex: 1,
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  saveButton: {},
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
