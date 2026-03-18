import { Ubicacion, CreateUbicacionDto, UpdateUbicacionDto, PaginationParams, PaginatedResponse } from '@/types';

export interface IUbicacionRepository {
  create(data: CreateUbicacionDto): Promise<Ubicacion>;
  findById(id: number): Promise<Ubicacion | null>;
  findAll(params: PaginationParams): Promise<PaginatedResponse<Ubicacion>>;
  findByEventoId(eventoId: number, params: PaginationParams): Promise<PaginatedResponse<Ubicacion>>;
  findByZonaId(zonaId: number, params: PaginationParams): Promise<PaginatedResponse<Ubicacion>>;
  findByEstado(estadoId: number, params: PaginationParams): Promise<PaginatedResponse<Ubicacion>>;
  update(id: number, data: UpdateUbicacionDto): Promise<Ubicacion | null>;
  delete(id: number): Promise<boolean>;
  exists(id: number): Promise<boolean>;
  updateEstado(id: number, estadoId: number): Promise<boolean>;
  findAvailableUbicaciones(eventoId: number): Promise<Ubicacion[]>;
}
