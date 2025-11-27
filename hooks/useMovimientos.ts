import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/axios';
import { API_ENDPOINTS } from '@/lib/endpoints';

export interface Movimiento {
  id?: number;
  tipoMovimiento: string;
  cantidad: number;
  costoUnitario: number;
  observacion?: string;
  origen?: string;
  fechaMovimiento: string;
  productoId: number;
  almacenId: number;
  usuarioId: number;
  loteId?: number;
  anulado: boolean;
}

function parsePayload<T = any>(res: any): T {
  return res?.data?.data ?? res?.data ?? res;
}

export const useMovimientos = () =>
  useQuery<Movimiento[], Error>({
    queryKey: ['movimientos'],
    queryFn: async () => {
      const res = await apiClient.get(API_ENDPOINTS.MOVIMIENTOS);
      return parsePayload<Movimiento[]>(res) ?? [];
    },
    staleTime: 2 * 60 * 1000,
  });

export const useCreateMovimientoEntrada = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await apiClient.post(API_ENDPOINTS.MOVIMIENTO_ENTRADA, data);
      return parsePayload(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['movimientos'] });
      queryClient.invalidateQueries({ queryKey: ['lotes'] });
      queryClient.invalidateQueries({ queryKey: ['productos'] });
    },
  });
};

export const useCreateMovimientoSalida = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await apiClient.post(API_ENDPOINTS.MOVIMIENTO_SALIDA_MANUAL, data);
      return parsePayload(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['movimientos'] });
      queryClient.invalidateQueries({ queryKey: ['lotes'] });
      queryClient.invalidateQueries({ queryKey: ['productos'] });
    },
  });
};
