import { useInfiniteQuery, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/axios';
import { API_ENDPOINTS } from '@/lib/endpoints';

export interface Almacen {
  id?: number;
  nombre: string;
  ubicacion?: string;
  capacidad?: number;
  activo: boolean;
}

function parsePayload<T = any>(res: any): T {
  return res?.data?.data ?? res?.data ?? res;
}

export const useAlmacenes = () =>
  useQuery<Almacen[], Error>({
    queryKey: ['almacenes'],
    queryFn: async () => {
      const res = await apiClient.get(API_ENDPOINTS.ALMACENES);
      return parsePayload<Almacen[]>(res) ?? [];
    },
    staleTime: 5 * 60 * 1000,
  });

export const useAlmacenesInfinite = (pageSize = 15) =>
  useInfiniteQuery<Almacen[], Error>({
    queryKey: ['almacenes-infinite'],
    queryFn: async ({ pageParam = 0 }) => {
      const res = await apiClient.get(API_ENDPOINTS.ALMACENES, {
        params: {
          limit: pageSize,
          offset: pageParam,
        },
      });
      const almacenes = parsePayload<Almacen[]>(res) ?? [];
      const start = pageParam as number;
      const end = start + pageSize;
      return almacenes.slice(start, end);
    },
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < pageSize) return undefined;
      return allPages.length * pageSize;
    },
    initialPageParam: 0,
    staleTime: 5 * 60 * 1000,
  });

export const useCreateAlmacen = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Almacen) => {
      const res = await apiClient.post(API_ENDPOINTS.ALMACENES, data);
      return parsePayload(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['almacenes'] });
    },
  });
};

export const useUpdateAlmacen = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Almacen }) => {
      const res = await apiClient.put(API_ENDPOINTS.ALMACEN_BY_ID(id), data);
      return parsePayload(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['almacenes'] });
    },
  });
};
