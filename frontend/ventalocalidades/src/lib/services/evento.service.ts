import { api, type ApiResponse } from '$lib/stores/api';
import type { 
  Evento, 
  CreateEventoDto, 
  UpdateEventoDto, 
  PaginationParams,
  Empresa
} from '$lib/types/api';

/**
 * Servicio para gestionar eventos
 */
export class EventoService {
  private readonly endpoint = '/eventos';

  /**
   * Obtener todos los eventos con paginación
   */
  async findAll(params?: PaginationParams): Promise<ApiResponse<Evento[]>> {
    const queryParams = params 
      ? `?page=${params.page}&limit=${params.limit}`
      : '';
    return api.get<Evento[]>(`${this.endpoint}${queryParams}`);
  }

  /**
   * Obtener un evento por ID
   */
  async findOne(id: number): Promise<ApiResponse<Evento>> {
    return api.get<Evento>(`${this.endpoint}/${id}`);
  }

  /**
   * Obtener zonas de un evento
   */
  async findZonas(id: number, params?: PaginationParams): Promise<ApiResponse<any[]>> {
    const queryParams = params 
      ? `?page=${params.page}&limit=${params.limit}`
      : '';
    return api.get<any[]>(`${this.endpoint}/${id}/zonas${queryParams}`);
  }

  /**
   * Obtener ubicaciones de un evento
   */
  async findUbicaciones(id: number, params?: PaginationParams): Promise<ApiResponse<any[]>> {
    const queryParams = params 
      ? `?page=${params.page}&limit=${params.limit}`
      : '';
    return api.get<any[]>(`${this.endpoint}/${id}/ubicaciones${queryParams}`);
  }

  /**
   * Obtener mapa de asientos de un evento
   */
  async getMapa(eventoId: number): Promise<ApiResponse<any>> {
    return api.get<any>(`${this.endpoint}/${eventoId}/mapa`);
  }

  /**
   * Obtener ubicaciones disponibles de un evento
   */
  async getUbicacionesDisponibles(eventoId: number): Promise<ApiResponse<any[]>> {
    return api.get<any[]>(`${this.endpoint}/${eventoId}/ubicaciones/disponibles`);
  }

  /**
   * Crear un nuevo evento
   */
  async create(data: CreateEventoDto): Promise<ApiResponse<Evento>> {
    return api.post<Evento>(this.endpoint, data);
  }

  /**
   * Actualizar un evento existente
   */
  async update(id: number, data: UpdateEventoDto): Promise<ApiResponse<Evento>> {
    return api.patch<Evento>(`${this.endpoint}/${id}`, data);
  }

  /**
   * Eliminar un evento
   */
  async remove(id: number): Promise<ApiResponse<void>> {
    return api.delete<void>(`${this.endpoint}/${id}`);
  }

  /**
   * Obtener eventos por empresa
   */
  async findByEmpresa(empresaId: number, params?: PaginationParams): Promise<ApiResponse<Evento[]>> {
    const queryParams = params 
      ? `?page=${params.page}&limit=${params.limit}`
      : '';
    return api.get<Evento[]>(`/empresas/${empresaId}/eventos${queryParams}`);
  }

  /**
   * Cambiar disponibilidad de un evento
   */
  async toggleDisponibilidad(id: number): Promise<ApiResponse<Evento>> {
    return api.patch<Evento>(`${this.endpoint}/${id}/disponibilidad`);
  }
}

// Exportar instancia única del servicio
export const eventoService = new EventoService();
