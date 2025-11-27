import { Tabs } from 'expo-router';
import React, { useState } from 'react';
import { View, TouchableOpacity, Modal, StyleSheet, Text } from 'react-native';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { router } from 'expo-router';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const [modalVisible, setModalVisible] = useState(false);
  const isDark = colorScheme === 'dark';

  const showModal = () => setModalVisible(true);
  const hideModal = () => setModalVisible(false);

  const menuItems = [
    { title: 'Almacenes', icon: 'building.2.fill', route: '/almacenes' as any },
    { title: 'Lotes', icon: 'tag.fill', route: '/lotes' as any },
    { title: 'Perfil', icon: 'person.circle.fill', route: '/perfil' as any },
    { title: 'Recetas', icon: 'book.fill', route: '/recetas' as any },
    { title: 'Reportes', icon: 'doc.text.fill', route: '/reportes' as any },
  ];

  return (
    <>
      {/* Modal global */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={hideModal}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={hideModal}
        >
          <View 
            style={[styles.modalContent, { backgroundColor: isDark ? '#1F2937' : '#FFFFFF' }]}
            onStartShouldSetResponder={() => true}
          >
            <View style={styles.modalHandle} />
            <Text style={[styles.modalTitle, { color: isDark ? '#F9FAFB' : '#111827' }]}>
              Más Opciones
            </Text>
            
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.menuItem,
                  { borderBottomColor: isDark ? '#374151' : '#E5E7EB' }
                ]}
                onPress={() => {
                  hideModal();
                  setTimeout(() => router.push(item.route), 300);
                }}
              >
                <IconSymbol size={24} name={item.icon as any} color={isDark ? '#5FD4CC' : '#1A3A52'} />
                <Text style={[styles.menuItemText, { color: isDark ? '#F9FAFB' : '#111827' }]}>
                  {item.title}
                </Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={[styles.closeButton, { backgroundColor: isDark ? '#374151' : '#F3F4F6' }]}
              onPress={hideModal}
            >
              <Text style={[styles.closeButtonText, { color: isDark ? '#F9FAFB' : '#111827' }]}>
                Cerrar
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      <Tabs
        screenOptions={{
          tabBarActiveTintColor: '#1A3A52',
          tabBarInactiveTintColor: colorScheme === 'dark' ? '#9CA3AF' : '#6B7280',
          headerShown: true,
          tabBarButton: HapticTab,
          headerStyle: {
            backgroundColor: colorScheme === 'dark' ? '#1F2937' : '#FFFFFF',
            elevation: 4,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
          },
          headerTintColor: colorScheme === 'dark' ? '#F9FAFB' : '#111827',
          tabBarStyle: {
            backgroundColor: colorScheme === 'dark' ? '#1F2937' : '#FFFFFF',
            borderTopWidth: 1,
            borderTopColor: colorScheme === 'dark' ? '#374151' : '#E5E7EB',
            height: 60,
            paddingBottom: 8,
            paddingTop: 8,
            elevation: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
          },
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Inicio',
            tabBarIcon: ({ color, focused }) => (
              <IconSymbol size={focused ? 28 : 24} name="house.fill" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="productos"
          options={{
            title: 'Productos',
            tabBarIcon: ({ color, focused }) => (
              <IconSymbol size={focused ? 28 : 24} name="cube.box.fill" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="movimientos"
          options={{
            title: 'Movimientos',
            tabBarIcon: ({ color, focused }) => (
              <IconSymbol size={focused ? 28 : 24} name="arrow.left.arrow.right" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="alertas"
          options={{
            title: 'Alertas',
            tabBarIcon: ({ color, focused }) => (
              <IconSymbol size={focused ? 28 : 24} name="bell.fill" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="more"
          options={{
            title: 'Más',
            tabBarIcon: ({ color, focused }) => (
              <IconSymbol size={focused ? 28 : 24} name="ellipsis.circle.fill" color={color} />
            ),
          }}
          listeners={{
            tabPress: (e) => {
              e.preventDefault();
              showModal();
            },
          }}
        />
      <Tabs.Screen
        name="almacenes"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="lotes"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="recetas"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="reportes"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="producto-form"
        options={{
          href: null,
          title: 'Formulario de Producto',
        }}
      />
      <Tabs.Screen
        name="almacen-form"
        options={{
          href: null,
          title: 'Formulario de Almacén',
        }}
      />
      <Tabs.Screen
        name="lote-form"
        options={{
          href: null,
          title: 'Formulario de Lote',
        }}
      />
      <Tabs.Screen
        name="alerta-form"
        options={{
          href: null,
          title: 'Formulario de Alerta',
        }}
      />
    </Tabs>
    </>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#D1D5DB',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 16,
    borderBottomWidth: 1,
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: '500',
  },
  closeButton: {
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
