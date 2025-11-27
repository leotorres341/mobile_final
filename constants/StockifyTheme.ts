/**
 * Colores de Stockify - Sincronizados con la versión web
 * Basado en el theme de Tailwind CSS de la app web
 */

export const StockifyColors = {
  // Colores primarios del logo Stockify
  primary: {
    DEFAULT: '#1A3A52', // Navy/Azul oscuro del logo
    light: '#2D5F7F',   // Navy más claro
    dark: '#0F2537',    // Navy más oscuro
    foreground: '#FFFFFF',
  },

  // Colores secundarios del logo
  secondary: {
    DEFAULT: '#20B2AA', // Teal/Verde azulado del logo
    light: '#5FD4CC',   // Teal más claro
    dark: '#178F88',    // Teal más oscuro
    foreground: '#FFFFFF',
  },

  accent: {
    DEFAULT: '#9ACD32', // Verde lima del logo
    light: '#B8E356',   // Verde lima claro
    dark: '#7BA428',    // Verde lima oscuro
    foreground: '#FFFFFF',
  },

  // Colores de estado
  success: {
    DEFAULT: '#20B2AA',  // Teal del logo
    light: '#E0F7F5',    // Teal muy claro
    dark: '#178F88',     // Teal oscuro
    foreground: '#FFFFFF',
  },

  warning: {
    DEFAULT: '#F59E0B',  // Amber
    light: '#FEF3C7',    // Amber claro
    dark: '#D97706',     // Amber oscuro
    foreground: '#FFFFFF',
  },

  destructive: {
    DEFAULT: '#EF4444',  // Red
    light: '#FEE2E2',    // Red claro
    dark: '#DC2626',     // Red oscuro
    foreground: '#FFFFFF',
  },

  info: {
    DEFAULT: '#20B2AA',  // Teal del logo
    light: '#E0F7F5',    // Teal muy claro
    dark: '#178F88',     // Teal oscuro
    foreground: '#FFFFFF',
  },

  // Colores de fondo
  background: {
    light: '#F9FAFB',    // Gray-50
    dark: '#363536',     // Custom dark background
  },

  // Colores de superficie/tarjetas
  card: {
    light: '#FFFFFF',
    dark: '#1F2937',     // Gray-800 (slightly lighter than background)
  },

  // Bordes
  border: {
    light: '#E5E7EB',    // Gray-200
    dark: '#374151',     // Gray-700
  },

  // Texto
  text: {
    primary: {
      light: '#111827',  // Gray-900
      dark: '#F9FAFB',   // Gray-50
    },
    secondary: {
      light: '#6B7280',  // Gray-500
      dark: '#9CA3AF',   // Gray-400
    },
    muted: {
      light: '#9CA3AF',  // Gray-400
      dark: '#6B7280',   // Gray-500
    },
  },

  // Sombras
  shadow: {
    color: '#000000',
    opacity: {
      light: 0.1,
      medium: 0.15,
      strong: 0.25,
    },
  },
};

// Helper para obtener colores según el tema
export const getThemeColors = (isDark: boolean) => ({
  background: isDark ? StockifyColors.background.dark : StockifyColors.background.light,
  card: isDark ? StockifyColors.card.dark : StockifyColors.card.light,
  border: isDark ? StockifyColors.border.dark : StockifyColors.border.light,
  text: {
    primary: isDark ? StockifyColors.text.primary.dark : StockifyColors.text.primary.light,
    secondary: isDark ? StockifyColors.text.secondary.dark : StockifyColors.text.secondary.light,
    muted: isDark ? StockifyColors.text.muted.dark : StockifyColors.text.muted.light,
  },
  primary: StockifyColors.primary.DEFAULT,
  success: StockifyColors.success.DEFAULT,
  warning: StockifyColors.warning.DEFAULT,
  destructive: StockifyColors.destructive.DEFAULT,
  info: StockifyColors.info.DEFAULT,
});

// Estilos de sombra comunes
export const Shadows = {
  small: {
    shadowColor: StockifyColors.shadow.color,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  medium: {
    shadowColor: StockifyColors.shadow.color,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  large: {
    shadowColor: StockifyColors.shadow.color,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  xl: {
    shadowColor: StockifyColors.shadow.color,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
};

// Border radius común
export const BorderRadius = {
  small: 8,
  medium: 12,
  large: 16,
  xl: 20,
  full: 9999,
};

// Espaciado común
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export default StockifyColors;
