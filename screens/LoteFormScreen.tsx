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
import { useAlmacenes } from '@/hooks/useAlmacenes';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import Toast from 'react-native-toast-message';

interface LoteForm {
  codigoLote: string;
  costoUnitario: string;
  costoTotal: string;
  cantidadInicial: string;
  cantidadDisponible: string;
  fechaCompra: string;
  fechaVencimiento: string;
  productoId: string;
  almacenId: string;
  estado: string;
}

export default function LoteFormScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === 'dark';
  const colors = getThemeColors(isDark);

  const { data: productos = [] } = useProductos();
  const { data: almacenes = [] } = useAlmacenes();

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState<'compra' | 'vencimiento' | null>(null);
  const [showTimePicker, setShowTimePicker] = useState<'compra' | 'vencimiento' | null>(null);
  const [tempDate, setTempDate] = useState<Date>(new Date());
  const [form, setForm] = useState<LoteForm>({
    codigoLote: '',
    costoUnitario: '',
    costoTotal: '',
    cantidadInicial: '',
    cantidadDisponible: '',
    fechaCompra: '',
    fechaVencimiento: '',
    productoId: '',
    almacenId: '',
    estado: 'ACTIVO',
  });

  const isEdit = !!id;

  useEffect(() => {
    if (isEdit) {
      loadLote();
    }
  }, [id]);

  const loadLote = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`${API_ENDPOINTS.LOTES}/${id}`);
      const lote = response.data;
      setForm({
        codigoLote: lote.codigoLote || '',
        costoUnitario: lote.costoUnitario?.toString() || '',
        costoTotal: lote.costoTotal?.toString() || '',
        cantidadInicial: lote.cantidadInicial?.toString() || '',
        cantidadDisponible: lote.cantidadDisponible?.toString() || '',
        fechaCompra: lote.fechaCompra || '',
        fechaVencimiento: lote.fechaVencimiento || '',
        productoId: lote.producto?.id?.toString() || '',
        almacenId: lote.almacen?.id?.toString() || '',
        estado: lote.estado || 'ACTIVO',
      });
    } catch (error: any) {
      Alert.alert('Error', 'No se pudo cargar el lote');
      console.error('Error loading lote:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: Date): string => {
    // Formato ISO8601 completo con milisegundos para Spring Boot
    return date.toISOString(); // Ej: 2025-11-25T23:20:00.000Z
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
      setShowDatePicker(null);
      return;
    }

    if (selectedDate) {
      setTempDate(selectedDate);
      setShowDatePicker(null);
      // Después de seleccionar la fecha, mostrar el time picker
      if (showDatePicker === 'compra') {
        setShowTimePicker('compra');
      } else if (showDatePicker === 'vencimiento') {
        setShowTimePicker('vencimiento');
      }
    }
  };

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    if (event.type === 'dismissed') {
      setShowTimePicker(null);
      return;
    }

    if (selectedTime) {
      // Combinar la fecha temporal con la hora seleccionada
      const combined = new Date(tempDate);
      combined.setHours(selectedTime.getHours());
      combined.setMinutes(selectedTime.getMinutes());
      combined.setSeconds(0);

      const formattedDate = formatDate(combined);
      
      if (showTimePicker === 'compra') {
        setForm({ ...form, fechaCompra: formattedDate });
      } else if (showTimePicker === 'vencimiento') {
        setForm({ ...form, fechaVencimiento: formattedDate });
      }
      
      setShowTimePicker(null);
    }
  };

  const openDatePicker = (type: 'compra' | 'vencimiento') => {
    const currentDate = type === 'compra' 
      ? (form.fechaCompra ? new Date(form.fechaCompra) : new Date())
      : (form.fechaVencimiento ? new Date(form.fechaVencimiento) : new Date());
    setTempDate(currentDate);
    setShowDatePicker(type);
  };

  const handleSave = async () => {
    if (!form.codigoLote.trim()) {
      Alert.alert('Error', 'El código del lote es requerido');
      return;
    }
    if (!form.productoId) {
      Alert.alert('Error', 'Debe seleccionar un producto');
      return;
    }
    if (!form.almacenId) {
      Alert.alert('Error', 'Debe seleccionar un almacén');
      return;
    }

    try {
      setSaving(true);
      const data = {
        codigoLote: form.codigoLote.trim(),
        costoUnitario: parseFloat(form.costoUnitario) || 0,
        costoTotal: parseFloat(form.costoTotal) || 0,
        cantidadInicial: parseFloat(form.cantidadInicial) || 0,
        cantidadDisponible: parseFloat(form.cantidadDisponible) || 0,
        fechaCompra: form.fechaCompra,
        fechaVencimiento: form.fechaVencimiento,
        producto: { id: parseInt(form.productoId) },
        almacen: { id: parseInt(form.almacenId) },
        estado: form.estado,
      };

      if (isEdit) {
        await apiClient.put(`${API_ENDPOINTS.LOTES}/${id}`, data);
        Toast.show({
          type: 'success',
          text1: '✓ Lote actualizado',
          text2: 'Los cambios se guardaron correctamente',
          position: 'top',
          visibilityTime: 3000,
        });
      } else {
        await apiClient.post(API_ENDPOINTS.LOTES, data);
        Toast.show({
          type: 'success',
          text1: '✓ Lote creado',
          text2: 'El lote se registró exitosamente',
          position: 'top',
          visibilityTime: 3000,
        });
      }

      setTimeout(() => router.back(), 500);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'No se pudo guardar el lote');
      console.error('Error saving lote:', error);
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
          {isEdit ? 'Editar Lote' : 'Nuevo Lote'}
        </Text>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text.secondary }]}>
              Código de Lote <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text.primary, borderColor: colors.border }]}
              value={form.codigoLote}
              onChangeText={(text) => setForm({ ...form, codigoLote: text })}
              placeholder="Ej: L001"
              placeholderTextColor={colors.text.secondary}
            />
          </View>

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
              Almacén <Text style={styles.required}>*</Text>
            </Text>
            <View style={[styles.pickerContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="business" size={20} color={StockifyColors.secondary.DEFAULT} style={styles.pickerIcon} />
              <Picker
                selectedValue={form.almacenId}
                onValueChange={(value) => setForm({ ...form, almacenId: value })}
                style={[styles.picker, { color: colors.text.primary }]}
                dropdownIconColor={colors.text.secondary}
              >
                <Picker.Item label="Seleccionar almacén" value="" />
                {almacenes.map((almacen: any) => (
                  <Picker.Item 
                    key={almacen.id} 
                    label={`${almacen.nombre} (ID: ${almacen.id})`} 
                    value={almacen.id.toString()} 
                  />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={[styles.label, { color: colors.text.secondary }]}>Cantidad Inicial</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, color: colors.text.primary, borderColor: colors.border }]}
                value={form.cantidadInicial}
                onChangeText={(text) => setForm({ ...form, cantidadInicial: text })}
                placeholder="0"
                placeholderTextColor={colors.text.secondary}
                keyboardType="decimal-pad"
              />
            </View>

            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={[styles.label, { color: colors.text.secondary }]}>Cantidad Disponible</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, color: colors.text.primary, borderColor: colors.border }]}
                value={form.cantidadDisponible}
                onChangeText={(text) => setForm({ ...form, cantidadDisponible: text })}
                placeholder="0"
                placeholderTextColor={colors.text.secondary}
                keyboardType="decimal-pad"
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={[styles.label, { color: colors.text.secondary }]}>Costo Unitario</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, color: colors.text.primary, borderColor: colors.border }]}
                value={form.costoUnitario}
                onChangeText={(text) => setForm({ ...form, costoUnitario: text })}
                placeholder="0.00"
                placeholderTextColor={colors.text.secondary}
                keyboardType="decimal-pad"
              />
            </View>

            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={[styles.label, { color: colors.text.secondary }]}>Costo Total</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, color: colors.text.primary, borderColor: colors.border }]}
                value={form.costoTotal}
                onChangeText={(text) => setForm({ ...form, costoTotal: text })}
                placeholder="0.00"
                placeholderTextColor={colors.text.secondary}
                keyboardType="decimal-pad"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text.secondary }]}>Fecha de Compra</Text>
            <TouchableOpacity
              style={[styles.dateButton, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => openDatePicker('compra')}
            >
              <Ionicons name="calendar" size={20} color={StockifyColors.primary.DEFAULT} />
              <Text style={[styles.dateText, { color: form.fechaCompra ? colors.text.primary : colors.text.secondary }]}>
                {formatDisplayDate(form.fechaCompra)}
              </Text>
              <Ionicons name="time" size={20} color={StockifyColors.primary.DEFAULT} />
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text.secondary }]}>Fecha de Vencimiento</Text>
            <TouchableOpacity
              style={[styles.dateButton, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => openDatePicker('vencimiento')}
            >
              <Ionicons name="calendar" size={20} color={StockifyColors.accent.DEFAULT} />
              <Text style={[styles.dateText, { color: form.fechaVencimiento ? colors.text.primary : colors.text.secondary }]}>
                {formatDisplayDate(form.fechaVencimiento)}
              </Text>
              <Ionicons name="time" size={20} color={StockifyColors.accent.DEFAULT} />
            </TouchableOpacity>
          </View>

          {showDatePicker && (
            <DateTimePicker
              value={tempDate}
              mode="date"
              display="default"
              onChange={handleDateChange}
            />
          )}

          {showTimePicker && (
            <DateTimePicker
              value={tempDate}
              mode="time"
              display="default"
              onChange={handleTimeChange}
            />
          )}

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text.secondary }]}>Estado</Text>
            <View style={styles.estadoContainer}>
              {['ACTIVO', 'CONSUMIDO', 'VENCIDO'].map((estado) => (
                <TouchableOpacity
                  key={estado}
                  style={[
                    styles.estadoChip,
                    form.estado === estado && styles.estadoChipSelected,
                    { borderColor: colors.border }
                  ]}
                  onPress={() => setForm({ ...form, estado })}
                >
                  <Text style={[
                    styles.estadoChipText,
                    { color: form.estado === estado ? '#FFFFFF' : colors.text.primary }
                  ]}>
                    {estado}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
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
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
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
  dateButton: {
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
  estadoContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  estadoChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  estadoChipSelected: {
    backgroundColor: StockifyColors.primary.DEFAULT,
    borderColor: StockifyColors.primary.DEFAULT,
  },
  estadoChipText: {
    fontSize: 14,
    fontWeight: '600',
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
