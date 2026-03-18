import { Evento, CreateEventoDto, UpdateEventoDto, PaginationParams, PaginatedResponse } from '@/types';

export interface IEventoRepository {
  create(data: CreateEventoDto): Promise<Evento>;
  findById(id: number): Promise<Evento | null>;
  findAll(params: PaginationParams): Promise<PaginatedResponse<Evento>>;
  findByEmpresaId(empresaId: number, params: PaginationParams): Promise<PaginatedResponse<Evento>>;
  update(id: number, data: UpdateEventoDto): Promise<Evento | null>;
  delete(id: number): Promise<boolean>;
  exists(id: number): Promise<boolean>;
}
