export const API_ENDPOINTS = {
  // Auth
  AUTH_SIGNUP: '/auth/signup',
  AUTH_LOGIN: '/auth/signin',
  AUTH_ME: '/auth/me',

  // Usuarios
  USUARIOS: '/usuarios',
  USUARIO_BY_ID: (id: number) => `/usuarios/${id}`,
  USUARIO_FOTO: (id: number) => `/usuarios/${id}/foto-perfil`,

  // Productos
  PRODUCTOS: '/productos',
  PRODUCTO_BY_ID: (id: number) => `/productos/${id}`,
  PRODUCTOS_FILTRAR: '/productos/filtrar', // ?categoria=X&activo=true
  PRODUCTOS_ACTIVO: '/productos/activo', // ?activo=true

  // Almacenes
  ALMACENES: '/almacenes',
  ALMACEN_BY_ID: (id: number) => `/almacenes/${id}`,
  ALMACENES_ACTIVOS: '/almacenes/activos',
  ALMACENES_BUSCAR: '/almacenes/buscar', // ?nombre=X
  ALMACEN_ESTADO: (id: number) => `/almacenes/${id}/estado`, // ?activo=true

  // Lotes
  LOTES: '/lotes',
  LOTE_BY_ID: (id: number) => `/lotes/${id}`,
  LOTES_BY_PRODUCTO: (productoId: number) => `/lotes/producto/${productoId}`,
  LOTES_DISPONIBLES: (productoId: number) => `/lotes/disponibles/${productoId}`,
  LOTES_VENCIMIENTO: '/lotes/vencimiento', // ?dias=30

  // Movimientos
  MOVIMIENTOS: '/movimientos',
  MOVIMIENTO_BY_ID: (id: number) => `/movimientos/${id}`,
  MOVIMIENTO_ENTRADA: '/movimientos/entrada',
  MOVIMIENTO_SALIDA_MANUAL: '/movimientos/salida-manual',
  MOVIMIENTO_SALIDA_RECETA: (recetaId: number) => `/movimientos/salida-receta/${recetaId}`, // ?porciones=X
  MOVIMIENTOS_FILTRAR: '/movimientos/filtrar', // ?tipo=X&desde=X&hasta=X
  MOVIMIENTOS_LOTE: (loteId: number) => `/movimientos/lote/${loteId}`,
  MOVIMIENTO_ANULAR: (id: number) => `/movimientos/anular/${id}`,

  // Recetas Base
  RECETAS_BASE: '/recetas-base',
  RECETA_BASE_BY_ID: (id: number) => `/recetas-base/${id}`,
  
  // Recetas Detalle
  RECETAS_DETALLE: '/recetas-detalle',
  RECETA_DETALLE_BY_ID: (id: number) => `/recetas-detalle/${id}`,
  RECETA_DETALLE_BY_RECETA: (recetaId: number) => `/recetas-detalle/receta/${recetaId}`,
  RECETA_DETALLE_BULK: '/recetas-detalle/bulk',

  // Valorizaciones
  VALORIZACIONES: '/valorizaciones',
  VALORIZACIONES_BY_ID: (id: number) => `/valorizaciones/${id}`,
  VALORIZACIONES_EJECUTAR: '/valorizaciones/ejecutar',
  VALORIZACIONES_ACTUAL: '/valorizaciones/actual',
  VALORIZACIONES_METODOS: '/valorizaciones/metodos',
  VALORIZACIONES_BY_PRODUCTO: (productoId: number) => `/valorizaciones/producto/${productoId}`,
  VALORIZACION_CERRAR: (id: number) => `/valorizaciones/${id}/cerrar`,
  VALORIZACIONES_LIMPIAR: '/valorizaciones/limpiar',

  // Alertas
  ALERTAS: '/alertas',
  ALERTA_BY_ID: (id: number | string) => `/alertas/${id}`,
  ALERTAS_PENDIENTES: '/alertas/pendientes',
  ALERTAS_ATENDIDAS: '/alertas/atendidas',
  ALERTAS_BY_PRIORIDAD: (prioridad: string) => `/alertas/prioridad/${prioridad}`,
  ALERTA_ATENDER: (id: number | string) => `/alertas/${id}/atender`,
  ALERTAS_LIMPIAR: '/alertas/limpiar',
  
  // Compatibilidad con nombres alternativos usados en hooks
  ALERTAS_NO_ATENDIDAS: '/alertas/pendientes',

  // Reportes
  REPORTES: '/reportes',
  REPORTE_BY_ID: (id: number) => `/reportes/${id}`,
  REPORTES_PDF: '/reportes/pdf', // ?periodo=YYYY-MM&usuarioId=X
} as const;

export default API_ENDPOINTS;
