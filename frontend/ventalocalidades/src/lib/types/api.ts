// Types para las entidades del sistema

export interface Empresa {
  id: number;
  nombre: string;
  nit?: string | null;
  _count?: {
    eventos: number;
  };
}

export interface CreateEmpresaDto {
  nombre: string;
  nit?: string;
}

export interface UpdateEmpresaDto {
  nombre?: string;
  nit?: string;
}

export interface Evento {
  id: number;
  empresaId: number;
  nombre: string;
  fechaEvento: string;
  mapaSvgPath?: string | null;
  configJson?: string | null;
  creadoEn: string;
  disponible: boolean;
  empresa?: Empresa;
  _count?: {
    ubicaciones: number;
  };
}

export interface CreateEventoDto {
  empresaId: number;
  nombre: string;
  fechaEvento: string;
  mapaSvgPath?: string;
}

export interface UpdateEventoDto {
  empresaId?: number;
  nombre?: string;
  fechaEvento?: string;
  mapaSvgPath?: string;
  disponible?: boolean;
}

export interface Zona {
  id: number;
  eventoId: number;
  tipoUbicacionId?: number | null;
  precioBase: string;
  colorHex: string;
  capacidad: number;
  superiorId?: number | null;
  evento?: Evento;
  tipoUbicacion?: {
    id: number;
    descripcion: string;
  };
  padre?: Zona;
  hijos?: Zona[];
  _count?: {
    ubicaciones: number;
  };
}

export interface CreateZonaDto {
  eventoId: number;
  tipoUbicacionId?: number;
  precioBase: number;
  colorHex: string;
  capacidad: number;
  superiorId?: number;
}

export interface UpdateZonaDto {
  tipoUbicacionId?: number;
  precioBase?: number;
  colorHex?: string;
  capacidad?: number;
  superiorId?: number;
}

export interface Ubicacion {
  id: number;
  eventoId: number;
  zonaId: number;
  tipoId?: number | null;
  estadoId: number;
  coordenadaX: number;
  coordenadaY: number;
  etiqueta?: string | null;
  zona?: Zona;
  tipo?: {
    id: number;
    descripcion: string;
  };
  estado?: {
    id: number;
    descripcion: string;
  };
}

export interface CreateUbicacionDto {
  eventoId: number;
  zonaId: number;
  tipoId?: number;
  coordenadaX: number;
  coordenadaY: number;
  etiqueta?: string;
}

export interface UpdateUbicacionDto {
  zonaId?: number;
  tipoId?: number;
  estadoId?: number;
  coordenadaX?: number;
  coordenadaY?: number;
  etiqueta?: string;
}

export interface Cliente {
  id: number;
  nombre: string;
  email: string;
  telefono?: string;
  creadoEn: string;
}

export interface CreateClienteDto {
  nombre: string;
  email: string;
  telefono?: string;
}

export interface UpdateClienteDto {
  nombre?: string;
  email?: string;
  telefono?: string;
}

export interface Transaccion {
  id: number;
  clienteId: number;
  monto: number;
  metodoPago: string;
  estado: string;
  referencia?: string;
  creadoEn: string;
}

export interface CreateTransaccionDto {
  clienteId: number;
  monto: number;
  metodoPago: string;
  referencia?: string;
}

export interface UpdateTransaccionDto {
  monto?: number;
  metodoPago?: string;
  estado?: string;
  referencia?: string;
}

export interface Reserva {
  id: number;
  eventoId: number;
  clienteId: number;
  transaccionId?: number | null;
  total: number;
  estado: 'PENDIENTE' | 'CONFIRMADA' | 'CANCELADA';
  motivoCancelacion?: string | null;
  createdAt: string;
  updatedAt?: string;
  evento?: Evento;
  cliente?: Cliente;
  transaccion?: Transaccion;
  ubicaciones?: Ubicacion[];
  _count?: {
    ubicaciones: number;
  };
}

export interface CreateReservaDto {
  eventoId: number;
  clienteId: number;
  transaccionId?: number;
  ubicacionesIds: number[];
}

export interface UpdateReservaDto {
  estado?: 'PENDIENTE' | 'CONFIRMADA' | 'CANCELADA';
  motivoCancelacion?: string;
}

// Types para paginación
export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Types para el mapa de asientos
export interface SeatMapData {
  id: number;
  coordenadaX: number;
  coordenadaY: number;
  estadoId: number;
  zonaId: number;
  etiqueta?: string;
}

export interface SeatMapResponse {
  seats: SeatMapData[];
  zones: Zona[];
}
