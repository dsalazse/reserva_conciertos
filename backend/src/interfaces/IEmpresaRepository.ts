import { Empresa, CreateEmpresaDto, UpdateEmpresaDto, PaginationParams, PaginatedResponse } from '@/types';

export interface IEmpresaRepository {
  create(data: CreateEmpresaDto): Promise<Empresa>;
  findById(id: number): Promise<Empresa | null>;
  findAll(params: PaginationParams): Promise<PaginatedResponse<Empresa>>;
  update(id: number, data: UpdateEmpresaDto): Promise<Empresa | null>;
  delete(id: number): Promise<boolean>;
  exists(id: number): Promise<boolean>;
}
