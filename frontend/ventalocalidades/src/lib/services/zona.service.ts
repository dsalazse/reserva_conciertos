import { api, type ApiResponse } from '$lib/stores/api';
import type { 
  Zona, 
  CreateZonaDto, 
  UpdateZonaDto, 
  PaginationParams,
  Evento
} from '$lib/types/api';

/**
 * Servicio para gestionar zonas
 */
export class ZonaService {
  private readonly endpoint = '/zonas';

  /**
   * Obtener todas las zonas con paginación
   */
  async findAll(params?: PaginationParams): Promise<ApiResponse<Zona[]>> {
    const queryParams = params 
      ? `?page=${params.page}&limit=${params.limit}`
      : '';
    return api.get<Zona[]>(`${this.endpoint}${queryParams}`);
  }

  /**
   * Obtener una zona por ID
   */
  async findOne(id: number): Promise<ApiResponse<Zona>> {
    return api.get<Zona>(`${this.endpoint}/${id}`);
  }

  /**
   * Obtener zonas por evento
   */
  async findByEvento(eventoId: number, params?: PaginationParams): Promise<ApiResponse<Zona[]>> {
    const queryParams = params 
      ? `?page=${params.page}&limit=${params.limit}`
      : '';
    return api.get<Zona[]>(`${this.endpoint}/evento/${eventoId}${queryParams}`);
  }

  /**
   * Obtener ubicaciones de una zona
   */
  async findUbicaciones(zonaId: number, params?: PaginationParams): Promise<ApiResponse<any[]>> {
    const queryParams = params 
      ? `?page=${params.page}&limit=${params.limit}`
      : '';
    return api.get<any[]>(`${this.endpoint}/${zonaId}/ubicaciones${queryParams}`);
  }

  /**
   * Crear una nueva zona
   */
  async create(data: CreateZonaDto): Promise<ApiResponse<Zona>> {
    return api.post<Zona>(this.endpoint, data);
  }

  /**
   * Actualizar una zona existente
   */
  async update(id: number, data: UpdateZonaDto): Promise<ApiResponse<Zona>> {
    return api.patch<Zona>(`${this.endpoint}/${id}`, data);
  }

  /**
   * Eliminar una zona
   */
  async remove(id: number): Promise<ApiResponse<void>> {
    return api.delete<void>(`${this.endpoint}/${id}`);
  }

  /**
   * Obtener jerarquía de zonas de un evento
   */
  async getJerarquia(eventoId: number): Promise<ApiResponse<Zona[]>> {
    return api.get<Zona[]>(`${this.endpoint}/evento/${eventoId}/jerarquia`);
  }

  /**
   * Actualizar capacidad de una zona
   */
  async updateCapacidad(id: number, capacidad: number): Promise<ApiResponse<Zona>> {
    return api.patch<Zona>(`${this.endpoint}/${id}/capacidad`, { capacidad });
  }

  /**
   * Actualizar precio de una zona
   */
  async updatePrecio(id: number, precioBase: number): Promise<ApiResponse<Zona>> {
    return api.patch<Zona>(`${this.endpoint}/${id}/precio`, { precioBase });
  }
}

// Exportar instancia única del servicio
export const zonaService = new ZonaService();
