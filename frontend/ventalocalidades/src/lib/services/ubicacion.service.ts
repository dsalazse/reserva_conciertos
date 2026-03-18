import { api, type ApiResponse, type PaginatedResponse } from '$lib/stores/api';
import type { 
  Ubicacion, 
  CreateUbicacionDto, 
  UpdateUbicacionDto, 
  PaginationParams,
  Zona,
  Evento
} from '$lib/types/api';

/**
 * Servicio para gestionar ubicaciones
 */
export class UbicacionService {
  private readonly endpoint = '/ubicaciones';

  /**
   * Obtener todas las ubicaciones con paginación
   */
  async findAll(params?: PaginationParams): Promise<ApiResponse<Ubicacion[]>> {
    const queryParams = params 
      ? `?page=${params.page}&limit=${params.limit}`
      : '';
    return api.get<Ubicacion[]>(`${this.endpoint}${queryParams}`);
  }

  /**
   * Obtener una ubicación por ID
   */
  async findOne(id: number): Promise<ApiResponse<Ubicacion>> {
    return api.get<Ubicacion>(`${this.endpoint}/${id}`);
  }

  /**
   * Obtener ubicaciones por evento
   */
  async findByEvento(eventoId: number, params?: PaginationParams): Promise<ApiResponse<Ubicacion[]>> {
    const queryParams = params 
      ? `?page=${params.page}&limit=${params.limit}`
      : '';
    return api.get<Ubicacion[]>(`${this.endpoint}/evento/${eventoId}${queryParams}`);
  }

  /**
   * Obtener ubicaciones por zona
   */
  async findByZona(zonaId: number, params?: PaginationParams): Promise<ApiResponse<Ubicacion[]>> {
    const queryParams = params 
      ? `?page=${params.page}&limit=${params.limit}`
      : '';
    return api.get<Ubicacion[]>(`${this.endpoint}/zona/${zonaId}${queryParams}`);
  }

  /**
   * Obtener mapa de asientos de un evento
   */
  async getMapa(eventoId: number): Promise<ApiResponse<any>> {
    return api.get<any>(`${this.endpoint}/mapa/${eventoId}`);
  }

  /**
   * Obtener ubicaciones disponibles de un evento
   */
  async getDisponibles(eventoId: number, params?: PaginationParams): Promise<ApiResponse<Ubicacion[]>> {
    const queryParams = params 
      ? `?page=${params.page}&limit=${params.limit}`
      : '';
    return api.get<Ubicacion[]>(`${this.endpoint}/disponibles/${eventoId}${queryParams}`);
  }

  /**
   * Crear una nueva ubicación
   */
  async create(data: CreateUbicacionDto): Promise<ApiResponse<Ubicacion>> {
    return api.post<Ubicacion>(this.endpoint, data);
  }

  /**
   * Crear múltiples ubicaciones (bulk)
   */
  async createBulk(ubicaciones: CreateUbicacionDto[]): Promise<ApiResponse<Ubicacion[]>> {
    return api.post<Ubicacion[]>(`${this.endpoint}/bulk`, { ubicaciones });
  }

  /**
   * Actualizar una ubicación existente
   */
  async update(id: number, data: UpdateUbicacionDto): Promise<ApiResponse<Ubicacion>> {
    return api.patch<Ubicacion>(`${this.endpoint}/${id}`, data);
  }

  /**
   * Actualizar estado de una ubicación
   */
  async updateEstado(id: number, estadoId: number): Promise<ApiResponse<Ubicacion>> {
    return api.patch<Ubicacion>(`${this.endpoint}/${id}/estado`, { estadoId });
  }

  /**
   * Actualizar múltiples ubicaciones (bulk)
   */
  async updateBulk(updates: { id: number; data: UpdateUbicacionDto }[]): Promise<ApiResponse<Ubicacion[]>> {
    return api.patch<Ubicacion[]>(`${this.endpoint}/bulk`, { updates });
  }

  /**
   * Eliminar una ubicación
   */
  async remove(id: number): Promise<ApiResponse<void>> {
    return api.delete<void>(`${this.endpoint}/${id}`);
  }

  /**
   * Eliminar múltiples ubicaciones (bulk)
   */
  async removeBulk(ids: number[]): Promise<ApiResponse<void>> {
    return api.delete<void>(`${this.endpoint}/bulk`, { ids });
  }

  /**
   * Bloquear asientos (reservar temporalmente)
   */
  async bloquearAsientos(eventoId: number, ubicacionesIds: number[], clienteId?: number): Promise<ApiResponse<any>> {
    return api.post<any>(`${this.endpoint}/bloquear`, {
      eventoId,
      ubicacionesIds,
      clienteId
    });
  }

  /**
   * Liberar asientos bloqueados
   */
  async liberarAsientos(eventoId: number, ubicacionesIds: number[]): Promise<ApiResponse<any>> {
    return api.post<any>(`${this.endpoint}/liberar`, {
      eventoId,
      ubicacionesIds
    });
  }

  /**
   * Obtener estadísticas de ocupación de un evento
   */
  async getEstadisticas(eventoId: number): Promise<ApiResponse<any>> {
    return api.get<any>(`${this.endpoint}/estadisticas/${eventoId}`);
  }

  /**
   * Generar matriz de asientos para un evento
   */
  async generarMatriz(eventoId: number, config: {
    filas: number;
    columnas: number;
    spacing: number;
    zonaId: number;
  }): Promise<ApiResponse<Ubicacion[]>> {
    return api.post<Ubicacion[]>(`${this.endpoint}/generar-matriz/${eventoId}`, config);
  }
}

// Exportar instancia única del servicio
export const ubicacionService = new UbicacionService();
