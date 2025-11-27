import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/axios';
import { API_ENDPOINTS } from '@/lib/endpoints';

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

export const useLotes = () =>
  useQuery<Lote[], Error>({
    queryKey: ['lotes'],
    queryFn: async () => {
      const res = await apiClient.get(API_ENDPOINTS.LOTES);
      return parsePayload<Lote[]>(res) ?? [];
    },
    staleTime: 2 * 60 * 1000,
  });

export const useLotesByProducto = (productoId: number) =>
  useQuery<Lote[], Error>({
    queryKey: ['lotes', 'producto', productoId],
    queryFn: async () => {
      const res = await apiClient.get(API_ENDPOINTS.LOTES_BY_PRODUCTO(productoId));
      return parsePayload<Lote[]>(res) ?? [];
    },
    enabled: !!productoId,
  });
