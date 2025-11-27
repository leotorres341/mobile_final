import { useInfiniteQuery, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/axios';
import { API_ENDPOINTS } from '@/lib/endpoints';

export interface Producto {
  id?: number;
  nombre: string;
  descripcion?: string;
  categoria: string;
  unidadMedida: string;
  stockMinimo: number;
  stockActual?: number;
  activo: boolean;
  precio?: number;
}

function parsePayload<T = any>(res: any): T {
  return res?.data?.data ?? res?.data ?? res;
}

export const useProductos = () =>
  useQuery<Producto[], Error>({
    queryKey: ['productos'],
    queryFn: async () => {
      const res = await apiClient.get(API_ENDPOINTS.PRODUCTOS);
      return parsePayload<Producto[]>(res) ?? [];
    },
    staleTime: 5 * 60 * 1000,
  });

// Hook con infinite scroll para paginación
export const useProductosInfinite = (pageSize = 20) =>
  useInfiniteQuery<Producto[], Error>({
    queryKey: ['productos-infinite'],
    queryFn: async ({ pageParam = 0 }) => {
      const res = await apiClient.get(API_ENDPOINTS.PRODUCTOS, {
        params: {
          limit: pageSize,
          offset: pageParam,
        },
      });
      const productos = parsePayload<Producto[]>(res) ?? [];
      
      // Si el backend no soporta paginación, simulamos localmente
      const allProductos = productos;
      const start = pageParam as number;
      const end = start + pageSize;
      return allProductos.slice(start, end);
    },
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < pageSize) return undefined;
      return allPages.length * pageSize;
    },
    initialPageParam: 0,
    staleTime: 5 * 60 * 1000,
  });

export const useProductoById = (id: number) =>
  useQuery<Producto, Error>({
    queryKey: ['producto', id],
    queryFn: async () => {
      const res = await apiClient.get(API_ENDPOINTS.PRODUCTO_BY_ID(id));
      return parsePayload<Producto>(res);
    },
    enabled: !!id,
  });

export const useCreateProducto = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Producto) => {
      const res = await apiClient.post(API_ENDPOINTS.PRODUCTOS, data);
      return parsePayload(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['productos'] });
    },
  });
};

export const useUpdateProducto = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Producto }) => {
      const res = await apiClient.put(API_ENDPOINTS.PRODUCTO_BY_ID(id), data);
      return parsePayload(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['productos'] });
    },
  });
};

export const useDeleteProducto = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await apiClient.delete(API_ENDPOINTS.PRODUCTO_BY_ID(id));
      return parsePayload(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['productos'] });
    },
  });
};
