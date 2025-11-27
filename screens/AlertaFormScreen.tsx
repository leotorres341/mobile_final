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
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/contexts/ThemeContext';
import { StockifyColors, getThemeColors } from '@/constants/StockifyTheme';
import { apiClient } from '@/lib/axios';
import { API_ENDPOINTS } from '@/lib/endpoints';
import { useProductos } from '@/hooks/useProductos';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import Toast from 'react-native-toast-message';

interface AlertaForm {
  productoId: string;
  prioridad: string;
  mensaje: string;
  fechaAlerta: string;
}

// Función auxiliar para formatear fecha (fuera del componente)
const formatDate = (date: Date): string => {
  // Formato ISO8601 completo con milisegundos para Spring Boot
  return date.toISOString(); // Ej: 2025-11-25T23:20:00.000Z
};

export default function AlertaFormScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === 'dark';
  const colors = getThemeColors(isDark);

  const { data: productos = [] } = useProductos();

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [tempDate, setTempDate] = useState<Date>(new Date());
  const [form, setForm] = useState<AlertaForm>({
    productoId: '',
    prioridad: 'MEDIA',
    mensaje: '',
    fechaAlerta: formatDate(new Date()),
  });

  const isEdit = !!id;

  // Actualizar fecha/hora actual cada minuto
  useEffect(() => {
    if (!isEdit) {
      const interval = setInterval(() => {
        setForm(prev => ({
          ...prev,
          fechaAlerta: formatDate(new Date())
        }));
      }, 60000); // Actualizar cada 60 segundos

      return () => clearInterval(interval);
    }
  }, [isEdit]);

  useEffect(() => {
    if (isEdit) {
      loadAlerta();
    } else {
      // Asegurar que siempre tenga la fecha actual al crear
      setForm(prev => ({
        ...prev,
        fechaAlerta: formatDate(new Date())
      }));
    }
  }, [id]);

  const loadAlerta = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(API_ENDPOINTS.ALERTA_BY_ID(id as string));
      const alerta = response.data;
      setForm({
        productoId: alerta.productoId?.toString() || '',
        prioridad: alerta.prioridad || 'MEDIA',
        mensaje: alerta.mensaje || '',
        fechaAlerta: alerta.fechaAlerta || '',
      });
    } catch (error: any) {
      Alert.alert('Error', 'No se pudo cargar la alerta');
      console.error('Error loading alerta:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDisplayDate = (dateStr: string): string => {
    if (!dateStr) return 'Seleccionar fecha y hora';
    try {
      const date = new Date(dateStr);
      return date.toLocaleString('es-ES', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (event.type === 'dismissed') {
      setShowDatePicker(false);
      return;
    }

    if (selectedDate) {
      setTempDate(selectedDate);
      setShowDatePicker(false);
      setShowTimePicker(true);
    }
  };

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    if (event.type === 'dismissed') {
      setShowTimePicker(false);
      return;
    }

    if (selectedTime) {
      const combined = new Date(tempDate);
      combined.setHours(selectedTime.getHours());
      combined.setMinutes(selectedTime.getMinutes());
      combined.setSeconds(0);

      const formattedDate = formatDate(combined);
      setForm({ ...form, fechaAlerta: formattedDate });
      setShowTimePicker(false);
    }
  };

  const openDatePicker = () => {
    const currentDate = form.fechaAlerta ? new Date(form.fechaAlerta) : new Date();
    setTempDate(currentDate);
    setShowDatePicker(true);
  };

  const getPrioridadColor = (prioridad: string) => {
    switch (prioridad) {
      case 'ALTA':
        return StockifyColors.destructive.DEFAULT;
      case 'MEDIA':
        return StockifyColors.warning.DEFAULT;
      case 'BAJA':
        return StockifyColors.secondary.DEFAULT;
      default:
        return StockifyColors.primary.DEFAULT;
    }
  };

  const handleSave = async () => {
    if (!form.productoId) {
      Alert.alert('Error', 'Debe seleccionar un producto');
      return;
    }
    if (!form.mensaje.trim()) {
      Alert.alert('Error', 'El mensaje es requerido');
      return;
    }

    try {
      setSaving(true);
      const data = {
        productoId: parseInt(form.productoId),
        prioridad: form.prioridad,
        mensaje: form.mensaje.trim(),
        fechaAlerta: formatDate(new Date()), // Siempre usar fecha/hora actual
        atendido: false,
      };

      if (isEdit) {
        await apiClient.put(API_ENDPOINTS.ALERTA_BY_ID(id as string), data);
        Toast.show({
          type: 'success',
          text1: '✓ Alerta actualizada',
          text2: 'Los cambios se guardaron correctamente',
          position: 'top',
          visibilityTime: 3000,
        });
      } else {
        await apiClient.post(API_ENDPOINTS.ALERTAS, data);
        Toast.show({
          type: 'success',
          text1: '✓ Alerta creada',
          text2: 'La alerta se registró exitosamente',
          position: 'top',
          visibilityTime: 3000,
        });
      }

      setTimeout(() => router.back(), 500);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'No se pudo guardar la alerta');
      console.error('Error saving alerta:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={StockifyColors.primary.DEFAULT} />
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
          {isEdit ? 'Editar Alerta' : 'Nueva Alerta'}
        </Text>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text.secondary }]}>
              Producto <Text style={styles.required}>*</Text>
            </Text>
            <View style={[styles.pickerContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="cube" size={20} color={StockifyColors.primary.DEFAULT} style={styles.pickerIcon} />
              <Picker
                selectedValue={form.productoId}
                onValueChange={(value) => setForm({ ...form, productoId: value })}
                style={[styles.picker, { color: colors.text.primary }]}
                dropdownIconColor={colors.text.secondary}
              >
                <Picker.Item label="Seleccionar producto" value="" />
                {productos.map((producto: any) => (
                  <Picker.Item 
                    key={producto.id} 
                    label={`${producto.nombre} (ID: ${producto.id})`} 
                    value={producto.id.toString()} 
                  />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text.secondary }]}>
              Prioridad <Text style={styles.required}>*</Text>
            </Text>
            <View style={styles.prioridadContainer}>
              {['BAJA', 'MEDIA', 'ALTA'].map((prioridad) => (
                <TouchableOpacity
                  key={prioridad}
                  style={[
                    styles.prioridadChip,
                    form.prioridad === prioridad && {
                      backgroundColor: getPrioridadColor(prioridad),
                      borderColor: getPrioridadColor(prioridad),
                    },
                    { borderColor: colors.border }
                  ]}
                  onPress={() => setForm({ ...form, prioridad })}
                >
                  <Text style={[
                    styles.prioridadChipText,
                    { color: form.prioridad === prioridad ? '#FFFFFF' : colors.text.primary }
                  ]}>
                    {prioridad}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text.secondary }]}>
              Mensaje <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.textArea, { backgroundColor: colors.card, color: colors.text.primary, borderColor: colors.border }]}
              value={form.mensaje}
              onChangeText={(text) => setForm({ ...form, mensaje: text })}
              placeholder="Describe la alerta..."
              placeholderTextColor={colors.text.secondary}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text.secondary }]}>Fecha y Hora Actual</Text>
            <View style={[styles.dateDisplay, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="calendar" size={20} color={StockifyColors.accent.DEFAULT} />
              <Text style={[styles.dateText, { color: colors.text.primary }]}>
                {formatDisplayDate(form.fechaAlerta)}
              </Text>
              <Ionicons name="time" size={20} color={StockifyColors.accent.DEFAULT} />
            </View>
            <Text style={[styles.helperText, { color: colors.text.secondary }]}>
              La fecha y hora se registran automáticamente
            </Text>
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
  prioridadContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  prioridadChip: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  prioridadChipText: {
    fontSize: 14,
    fontWeight: '600',
  },
  textArea: {
    minHeight: 100,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
  },
  dateDisplay: {
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    gap: 12,
  },
  dateText: {
    flex: 1,
    fontSize: 16,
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
