import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/axios';
import { API_ENDPOINTS } from '@/lib/endpoints';

export interface Alerta {
  id?: number;
  productoId: number;
  prioridad: string;
  fechaAlerta: string;
  atendido: boolean;
  mensaje: string;
}

function parsePayload<T = any>(res: any): T {
  return res?.data?.data ?? res?.data ?? res;
}

export const useAlertas = () =>
  useQuery<Alerta[], Error>({
    queryKey: ['alertas'],
    queryFn: async () => {
      const res = await apiClient.get(API_ENDPOINTS.ALERTAS);
      return parsePayload<Alerta[]>(res) ?? [];
    },
    staleTime: 60 * 1000,
  });

export const useAlertasPendientes = () =>
  useQuery<Alerta[], Error>({
    queryKey: ['alertas', 'pendientes'],
    queryFn: async () => {
      const res = await apiClient.get(API_ENDPOINTS.ALERTAS_PENDIENTES);
      return parsePayload<Alerta[]>(res) ?? [];
    },
    staleTime: 60 * 1000,
  });

export const useAtenderAlerta = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number | string) => {
      const res = await apiClient.put(API_ENDPOINTS.ALERTA_ATENDER(id));
      return parsePayload(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alertas'] });
    },
  });
};
