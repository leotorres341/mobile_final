import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient } from '@/lib/axios';
import { API_ENDPOINTS } from '@/lib/endpoints';

type User = {
  id: number;
  telefono: number;
  email: string;
  rol: string;
  nombre?: string;
  apellido?: string;
  fotoPerfilUrl?: string;
} | null;

type AuthContextValue = {
  user: User;
  isAuthenticated: boolean;
  token: string | null;
  loading: boolean;
  initialized: boolean;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  signup: (data: {
    nombre: string;
    apellido: string;
    telefono: number;
    sede: string;
    email: string;
    password: string;
    rol: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User>(null);
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const fetchMe = async (tk?: string) => {
    const usedToken = tk ?? token;
    if (!usedToken) {
      setUser(null);
      return;
    }
    setLoading(true);
    try {
      console.log('[Auth] Fetching user info...');
      const res = await apiClient.get(API_ENDPOINTS.AUTH_ME, {
        headers: { Authorization: `Bearer ${usedToken}` },
      });
      console.log('[Auth] User fetched successfully:', res.data);
      setUser(res.data);
    } catch (err: any) {
      console.error('[Auth] fetchMe error:', err?.response?.data || err?.message || err);
      await AsyncStorage.removeItem('token');
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const signup = async (data: {
    nombre: string;
    apellido: string;
    telefono: number;
    sede: string;
    email: string;
    password: string;
    rol: string;
  }) => {
    try {
      const res = await apiClient.post(API_ENDPOINTS.AUTH_SIGNUP, data);
      const tk = res.data?.token || res.data?.accessToken;
      if (tk) {
        await AsyncStorage.setItem('token', tk);
        setToken(tk);
        await fetchMe(tk);
      }
    } catch (err: any) {
      console.error('[Auth] signup error', err);
      throw new Error(err?.response?.data?.message || 'Error al registrarse');
    }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        console.log('[Auth] Initializing...');
        const tk = await AsyncStorage.getItem('token');
        console.log('[Auth] Token from storage:', tk ? 'Found' : 'Not found');
        if (!mounted) return;
        if (!tk) {
          console.log('[Auth] No token, setting initialized');
          setInitialized(true);
          return;
        }
        setToken(tk);
        await fetchMe(tk);
        console.log('[Auth] Initialization complete');
      } catch (error) {
        console.error('[Auth] init error:', error);
      } finally {
        if (mounted) {
          console.log('[Auth] Setting initialized to true');
          setInitialized(true);
        }
      }
    })();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (credentials: { email: string; password: string }) => {
    try {
      const res = await apiClient.post(API_ENDPOINTS.AUTH_LOGIN, credentials);
      const tk = res.data?.token || res.data?.accessToken;
      if (!tk) {
        throw new Error('Token no recibido del servidor');
      }
      await AsyncStorage.setItem('token', tk);
      setToken(tk);
      await fetchMe(tk);
    } catch (err: any) {
      console.error('[Auth] login error', err);
      throw new Error(err?.response?.data?.message || 'Error al iniciar sesión');
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user_data');
      setToken(null);
      setUser(null);
    } catch (error) {
      console.error('[Auth] logout error', error);
    }
  };

  const refresh = async () => {
    await fetchMe();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        token,
        loading,
        initialized,
        login,
        signup,
        logout,
        refresh,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
