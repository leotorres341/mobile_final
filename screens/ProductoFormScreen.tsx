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

interface ProductoForm {
  nombre: string;
  descripcion: string;
  unidadMedida: string;
  categoria: string;
  stockMinimo: string;
  stockActual: string;
  activo: boolean;
}

export default function ProductoFormScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === 'dark';
  const colors = getThemeColors(isDark);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ProductoForm>({
    nombre: '',
    descripcion: '',
    unidadMedida: 'Kg',
    categoria: '',
    stockMinimo: '',
    stockActual: '',
    activo: true,
  });

  const isEdit = !!id;

  useEffect(() => {
    if (isEdit) {
      loadProducto();
    }
  }, [id]);

  const loadProducto = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`${API_ENDPOINTS.PRODUCTOS}/${id}`);
      const producto = response.data;
      setForm({
        nombre: producto.nombre || '',
        descripcion: producto.descripcion || '',
        unidadMedida: producto.unidadMedida || 'Kg',
        categoria: producto.categoria || '',
        stockMinimo: producto.stockMinimo?.toString() || '',
        stockActual: producto.stockActual?.toString() || '',
        activo: producto.activo ?? true,
      });
    } catch (error: any) {
      Alert.alert('Error', 'No se pudo cargar el producto');
      console.error('Error loading producto:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!form.nombre.trim()) {
      Alert.alert('Error', 'El nombre es requerido');
      return;
    }
    if (!form.categoria.trim()) {
      Alert.alert('Error', 'La categoría es requerida');
      return;
    }

    try {
      setSaving(true);
      const data = {
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim(),
        unidadMedida: form.unidadMedida,
        categoria: form.categoria.trim(),
        stockMinimo: parseFloat(form.stockMinimo) || 0,
        stockActual: parseFloat(form.stockActual) || 0,
        activo: form.activo,
      };

      if (isEdit) {
        await apiClient.put(`${API_ENDPOINTS.PRODUCTOS}/${id}`, data);
        Alert.alert('Éxito', 'Producto actualizado correctamente');
      } else {
        await apiClient.post(API_ENDPOINTS.PRODUCTOS, data);
        Alert.alert('Éxito', 'Producto creado correctamente');
      }

      router.back();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'No se pudo guardar el producto');
      console.error('Error saving producto:', error);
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
          {isEdit ? 'Editar Producto' : 'Nuevo Producto'}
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
              placeholder="Ej: Harina de trigo"
              placeholderTextColor={colors.text.secondary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text.secondary }]}>Descripción</Text>
            <TextInput
              style={[styles.textArea, { backgroundColor: colors.card, color: colors.text.primary, borderColor: colors.border }]}
              value={form.descripcion}
              onChangeText={(text) => setForm({ ...form, descripcion: text })}
              placeholder="Descripción del producto..."
              placeholderTextColor={colors.text.secondary}
              multiline
              numberOfLines={4}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text.secondary }]}>
              Categoría <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text.primary, borderColor: colors.border }]}
              value={form.categoria}
              onChangeText={(text) => setForm({ ...form, categoria: text })}
              placeholder="Ej: Alimentos, Bebidas, Lácteos..."
              placeholderTextColor={colors.text.secondary}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={[styles.label, { color: colors.text.secondary }]}>Unidad de Medida</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, color: colors.text.primary, borderColor: colors.border }]}
                value={form.unidadMedida}
                onChangeText={(text) => setForm({ ...form, unidadMedida: text })}
                placeholder="Kg, Litros, Unidades..."
                placeholderTextColor={colors.text.secondary}
              />
            </View>

            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={[styles.label, { color: colors.text.secondary }]}>Estado</Text>
              <View style={[styles.switchContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.switchLabel, { color: colors.text.primary }]}>
                  {form.activo ? 'Activo' : 'Inactivo'}
                </Text>
                <TouchableOpacity
                  style={[
                    styles.switch,
                    { backgroundColor: form.activo ? StockifyColors.primary.DEFAULT : colors.text.muted }
                  ]}
                  onPress={() => setForm({ ...form, activo: !form.activo })}
                  activeOpacity={0.7}
                >
                  <View style={[styles.switchThumb, { marginLeft: form.activo ? 22 : 2 }]} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={[styles.label, { color: colors.text.secondary }]}>Stock Mínimo</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, color: colors.text.primary, borderColor: colors.border }]}
                value={form.stockMinimo}
                onChangeText={(text) => setForm({ ...form, stockMinimo: text })}
                placeholder="0"
                placeholderTextColor={colors.text.secondary}
                keyboardType="decimal-pad"
              />
            </View>

            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={[styles.label, { color: colors.text.secondary }]}>Stock Actual</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, color: colors.text.primary, borderColor: colors.border }]}
                value={form.stockActual}
                onChangeText={(text) => setForm({ ...form, stockActual: text })}
                placeholder="0"
                placeholderTextColor={colors.text.secondary}
                keyboardType="decimal-pad"
              />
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
  textArea: {
    minHeight: 100,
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
  switchContainer: {
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  switch: {
    width: 48,
    height: 28,
    borderRadius: 14,
    padding: 2,
    justifyContent: 'center',
  },
  switchThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
});
