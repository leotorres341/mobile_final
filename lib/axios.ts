import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_CONFIG from './config';

console.log('API_BASE_URL:', API_CONFIG.BASE_URL);

export const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: API_CONFIG.TIMEOUT,
});

// Request interceptor para agregar el token de autenticación
apiClient.interceptors.request.use(
  async (config) => {
    console.log('[api] request:', config.method, config.baseURL + (config.url ?? ''), config.data);
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('[api] error getting token:', error);
    }
    return config;
  },
  (error) => {
    console.error('[api] request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor para manejar respuestas y errores
apiClient.interceptors.response.use(
  (response) => {
    console.log('[api] ✅ response:', response.status, response.config.url);
    console.log('[api] response data:', JSON.stringify(response.data).substring(0, 200));
    return response;
  },
  async (error) => {
    // Logs detallados del error
    if (error.response) {
      // El servidor respondió con un código de error
      const status = error.response.status;
      const url = error.config.url;
      
      // Errores 404 esperados del negocio (no hay datos) - solo log informativo
      if (status === 404 && error.response.data?.message) {
        console.log('[api] ℹ️  No data:', url, '-', error.response.data.message);
      } else {
        // Otros errores sí son problemáticos
        console.error('[api] ❌ Server error:', status, url);
        console.error('[api] Error data:', error.response.data);
      }
    } else if (error.request) {
      // La petición se hizo pero no hubo respuesta
      console.error('[api] ❌ No response from server:', error.config.url);
      console.error('[api] Request:', error.request);
      console.error('[api] Error message:', error.message);
    } else {
      // Algo pasó al configurar la petición
      console.error('[api] ❌ Request setup error:', error.message);
    }
    
    if (error.response?.status === 401) {
      // Si hay error de autenticación, limpiar token y redirigir
      try {
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('user_data');
        // Nota: En React Native con expo-router, manejaremos la navegación en el AuthContext
      } catch (err) {
        console.error('[api] error removing token:', err);
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
