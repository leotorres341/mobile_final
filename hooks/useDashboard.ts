import { useQuery } from '@tanstack/react-query';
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

export interface Lote {
  id?: number;
  codigoLote: string;
  costoUnitario: number;
  costoTotal: number;
  cantidadInicial: number;
  cantidadDisponible: number;
  fechaCompra: string;
  fechaVencimiento: string;
  producto: { id: number; nombre: string };
  almacen: { id: number; nombre: string };
  estado: string;
}

function parsePayload<T = any>(res: any): T {
  return res?.data?.data ?? res?.data ?? res;
}

export const useAlertasPendientes = () =>
  useQuery<Alerta[], Error>({
    queryKey: ['alertas', 'pendientes'],
    queryFn: async () => {
      const res = await apiClient.get(API_ENDPOINTS.ALERTAS_PENDIENTES);
      return parsePayload<Alerta[]>(res) ?? [];
    },
    staleTime: 60 * 1000,
  });

export const useMovimientosDelDia = () => {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  return useQuery<Movimiento[], Error>({
    queryKey: ['movimientos', 'dia', today],
    queryFn: async () => {
      const res = await apiClient.get(
        `${API_ENDPOINTS.MOVIMIENTOS_FILTRAR}?desde=${today}T00:00:00&hasta=${today}T23:59:59`
      );
      return parsePayload<Movimiento[]>(res) ?? [];
    },
    staleTime: 60 * 1000,
  });
};

export const useLotesPorVencer = (dias: number = 30) =>
  useQuery<Lote[], Error>({
    queryKey: ['lotes', 'vencimiento', dias],
    queryFn: async () => {
      try {
        const res = await apiClient.get(`${API_ENDPOINTS.LOTES_VENCIMIENTO}?dias=${dias}`);
        return parsePayload<Lote[]>(res) ?? [];
      } catch (error: any) {
        // Si es 404, significa que no hay lotes por vencer - devolver array vacío
        if (error.response?.status === 404) {
          return [];
        }
        throw error;
      }
    },
    staleTime: 60 * 1000,
  });
