import { Empresa as PrismaEmpresa, Evento as PrismaEvento, TipoUbicacion as PrismaTipoUbicacion, Estado as PrismaEstado, Ubicacion as PrismaUbicacion, Zona as PrismaZona, Cliente as PrismaCliente, Transaccion as PrismaTransaccion } from '@prisma/client';

export type Empresa = PrismaEmpresa;
export type Evento = PrismaEvento;
export type TipoUbicacion = PrismaTipoUbicacion;
export type Estado = PrismaEstado;
export type Ubicacion = PrismaUbicacion;
export type Zona = PrismaZona;
export type Cliente = PrismaCliente;
export type Transaccion = PrismaTransaccion;

export interface CreateEmpresaDto {
  nombre: string;
}

export interface CreateEventoDto {
  empresaId: number;
  nombre: string;
  fechaEvento: Date;
  mapaSvgPath?: string;
}

export interface CreateZonaDto {
  eventoId: number;
  tipoUbicacionId?: number;
  precioBase: number;
  colorHex?: string;
  capacidad?: number;
  superiorId?: number;
}

export interface CreateUbicacionDto {
  eventoId: number;
  zonaId: number;
  coordenadaX: number;
  coordenadaY: number;
  tipoId?: number;
  etiqueta?: string;
}

export interface CreateClienteDto {
  numeroIdentificacion?: string;
  nombre?: string;
  email?: string;
  celular?: string;
}

export interface CreateTransaccionDto {
  eventoId?: number;
  clienteId?: number;
  total?: number;
  estadoPago?: string;
}

export interface UpdateEmpresaDto {
  nombre?: string;
}

export interface UpdateEventoDto {
  empresaId?: number;
  nombre?: string;
  fechaEvento?: Date;
  mapaSvgPath?: string;
}

export interface UpdateZonaDto {
  tipoUbicacionId?: number;
  precioBase?: number;
  colorHex?: string;
  capacidad?: number;
  superiorId?: number;
}

export interface UpdateUbicacionDto {
  zonaId?: number;
  coordenadaX?: number;
  coordenadaY?: number;
  tipoId?: number;
  estadoId?: number;
  etiqueta?: string;
}

export interface UpdateClienteDto {
  numeroIdentificacion?: string;
  nombre?: string;
  email?: string;
  celular?: string;
}

export interface UpdateTransaccionDto {
  eventoId?: number;
  clienteId?: number;
  total?: number;
  estadoPago?: string;
}


export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Extended types with relations
export interface EventoWithRelations extends PrismaEvento {
  empresa?: Empresa;
  zonas: Zona[];
  ubicaciones: Ubicacion[];
  transacciones: Transaccion[];
}

export interface ZonaWithRelations extends PrismaZona {
  evento: Evento;
  tipoUbicacion?: TipoUbicacion;
  padre?: Zona;
  hijos: Zona[];
  ubicaciones: Ubicacion[];
}

export interface UbicacionWithRelations extends PrismaUbicacion {
  evento: Evento;
  zona: Zona;
  tipo?: TipoUbicacion;
  estado?: Estado;
  transaccion?: Transaccion;
}

export interface ClienteWithRelations extends PrismaCliente {
  transacciones: Transaccion[];
}

export interface TransaccionWithRelations extends PrismaTransaccion {
  evento?: Evento;
  cliente?: Cliente;
  ubicaciones: Ubicacion[];
}

export interface EmpresaWithRelations extends PrismaEmpresa {
  eventos: Evento[];
}
