/**
 * Configuración de la API
 * 
 * Las variables de entorno se configuran en el archivo .env
 * Copia .env.example a .env y configura tus valores
 */

// Obtener variables de entorno de Expo
const getEnvVar = (key: string, fallback: string = ''): string => {
  const value = process.env[key];
  if (!value) {
    console.warn(
      `⚠️ Variable de entorno ${key} no configurada.\n` +
      `Usando valor por defecto. Por favor, configura ${key} en tu archivo .env`
    );
    return fallback;
  }
  console.log(`✅ ${key} configurado correctamente`);
  return value;
};

export const API_CONFIG = {
  BASE_URL: getEnvVar('EXPO_PUBLIC_API_BASE_URL', 'http://localhost:3000/api'),
  TIMEOUT: parseInt(process.env.EXPO_PUBLIC_API_TIMEOUT || '15000', 10),
};

/**
 * Ejemplos de configuración en .env:
 * 
 * Producción:
 * EXPO_PUBLIC_API_BASE_URL=https://api.stockify.com/api
 * 
 * Desarrollo local:
 * EXPO_PUBLIC_API_BASE_URL=http://localhost:3000/api
 * 
 * Android Emulator:
 * EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:3000/api
 * 
 * Dispositivo físico (reemplaza con tu IP local):
 * EXPO_PUBLIC_API_BASE_URL=http://192.168.1.100:3000/api
 */

export default API_CONFIG;
