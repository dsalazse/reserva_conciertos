import { api, type ApiResponse, type PaginatedResponse } from '$lib/stores/api';
import type { 
  Empresa, 
  CreateEmpresaDto, 
  UpdateEmpresaDto, 
  PaginationParams,
  PaginatedResponse as PaginatedResponseType
} from '$lib/types/api';

/**
 * Servicio para gestionar empresas
 */
export class EmpresaService {
  private readonly endpoint = '/empresas';

  /**
   * Obtener todas las empresas con paginación
   */
  async findAll(params?: PaginationParams): Promise<ApiResponse<Empresa[]>> {
    const queryParams = params 
      ? `?page=${params.page}&limit=${params.limit}`
      : '';
    return api.get<Empresa[]>(`${this.endpoint}${queryParams}`);
  }

  /**
   * Obtener una empresa por ID
   */
  async findOne(id: number): Promise<ApiResponse<Empresa>> {
    return api.get<Empresa>(`${this.endpoint}/${id}`);
  }

  /**
   * Obtener eventos de una empresa
   */
  async findEventos(id: number, params?: PaginationParams): Promise<ApiResponse<any[]>> {
    const queryParams = params 
      ? `?page=${params.page}&limit=${params.limit}`
      : '';
    return api.get<any[]>(`${this.endpoint}/${id}/eventos${queryParams}`);
  }

  /**
   * Crear una nueva empresa
   */
  async create(data: CreateEmpresaDto): Promise<ApiResponse<Empresa>> {
    return api.post<Empresa>(this.endpoint, data);
  }

  /**
   * Actualizar una empresa existente
   */
  async update(id: number, data: UpdateEmpresaDto): Promise<ApiResponse<Empresa>> {
    return api.patch<Empresa>(`${this.endpoint}/${id}`, data);
  }

  /**
   * Eliminar una empresa
   */
  async remove(id: number): Promise<ApiResponse<void>> {
    return api.delete<void>(`${this.endpoint}/${id}`);
  }
}

// Exportar instancia única del servicio
export const empresaService = new EmpresaService();
