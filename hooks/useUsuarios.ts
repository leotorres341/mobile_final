import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/axios';
import { API_ENDPOINTS } from '@/lib/endpoints';

export interface Usuario {
  id?: number;
  nombre: string;
  email: string;
  rol: string;
  activo?: boolean;
  fotoPerfilUrl?: string;
}

function parsePayload<T = any>(res: any): T {
  return res?.data?.data ?? res?.data ?? res;
}

export const useUsuarios = () =>
  useQuery<Usuario[], Error>({
    queryKey: ['usuarios'],
    queryFn: async () => {
      const res = await apiClient.get(API_ENDPOINTS.USUARIOS);
      const data = parsePayload<Usuario[]>(res);
      console.log('[useUsuarios] Raw data:', data);
      // Asegurarse de que sea un array
      if (Array.isArray(data)) {
        return data;
      }
      return [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

export const useUsuarioById = (id: number | string) =>
  useQuery<Usuario, Error>({
    queryKey: ['usuarios', id],
    queryFn: async () => {
      const res = await apiClient.get(API_ENDPOINTS.USUARIO_BY_ID(Number(id)));
      return parsePayload<Usuario>(res);
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });

export const useCreateUsuario = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<Usuario, 'id'>) => {
      const res = await apiClient.post(API_ENDPOINTS.USUARIOS, data);
      return parsePayload(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['usuarios'] });
    },
  });
};

export const useUpdateUsuario = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Usuario> }) => {
      const res = await apiClient.put(API_ENDPOINTS.USUARIO_BY_ID(id), data);
      return parsePayload(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['usuarios'] });
    },
  });
};

export const useDeleteUsuario = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await apiClient.delete(API_ENDPOINTS.USUARIO_BY_ID(id));
      return parsePayload(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['usuarios'] });
    },
  });
};
