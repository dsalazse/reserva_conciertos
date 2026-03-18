import { api, type ApiResponse, API_BASE_URL } from '$lib/stores/api';
import type { 
  Reserva, 
  CreateReservaDto, 
  UpdateReservaDto, 
  PaginationParams,
  Evento,
  Cliente
} from '$lib/types/api';

/**
 * Servicio para gestionar reservas
 */
export class ReservaService {
  private readonly endpoint = '/reservas';

  /**
   * Obtener todas las reservas con paginación
   */
  async findAll(params?: PaginationParams): Promise<ApiResponse<Reserva[]>> {
    const queryParams = params 
      ? `?page=${params.page}&limit=${params.limit}`
      : '';
    return api.get<Reserva[]>(`${this.endpoint}${queryParams}`);
  }

  /**
   * Obtener una reserva por ID
   */
  async findOne(id: number): Promise<ApiResponse<Reserva>> {
    return api.get<Reserva>(`${this.endpoint}/${id}`);
  }

  /**
   * Obtener reservas por evento
   */
  async findByEvento(eventoId: number, params?: PaginationParams): Promise<ApiResponse<Reserva[]>> {
    const queryParams = params 
      ? `?page=${params.page}&limit=${params.limit}`
      : '';
    return api.get<Reserva[]>(`${this.endpoint}/evento/${eventoId}${queryParams}`);
  }

  /**
   * Obtener reservas por cliente
   */
  async findByCliente(clienteId: number, params?: PaginationParams): Promise<ApiResponse<Reserva[]>> {
    const queryParams = params 
      ? `?page=${params.page}&limit=${params.limit}`
      : '';
    return api.get<Reserva[]>(`${this.endpoint}/cliente/${clienteId}${queryParams}`);
  }

  /**
   * Crear una nueva reserva
   */
  async create(data: CreateReservaDto): Promise<ApiResponse<Reserva>> {
    return api.post<Reserva>(this.endpoint, data);
  }

  /**
   * Actualizar una reserva existente
   */
  async update(id: number, data: UpdateReservaDto): Promise<ApiResponse<Reserva>> {
    return api.patch<Reserva>(`${this.endpoint}/${id}`, data);
  }

  /**
   * Confirmar una reserva
   */
  async confirmar(id: number): Promise<ApiResponse<Reserva>> {
    return api.patch<Reserva>(`${this.endpoint}/${id}/confirmar`);
  }

  /**
   * Cancelar una reserva
   */
  async cancelar(id: number, motivo?: string): Promise<ApiResponse<Reserva>> {
    return api.patch<Reserva>(`${this.endpoint}/${id}/cancelar`, { motivo });
  }

  /**
   * Eliminar una reserva
   */
  async remove(id: number): Promise<ApiResponse<void>> {
    return api.delete<void>(`${this.endpoint}/${id}`);
  }

  /**
   * Bloquear asientos temporalmente
   */
  async bloquearAsientos(eventoId: number, ubicacionesIds: number[], clienteId: number): Promise<ApiResponse<any>> {
    return api.post<any>(`${this.endpoint}/bloquear-asientos`, {
      eventoId,
      ubicacionesIds,
      clienteId
    });
  }

  /**
   * Liberar asientos bloqueados
   */
  async liberarAsientos(eventoId: number, ubicacionesIds: number[]): Promise<ApiResponse<any>> {
    return api.post<any>(`${this.endpoint}/liberar-asientos`, {
      eventoId,
      ubicacionesIds
    });
  }

  /**
   * Obtener estadísticas de reservas de un evento
   */
  async getEstadisticas(eventoId: number): Promise<ApiResponse<any>> {
    return api.get<any>(`${this.endpoint}/estadisticas/${eventoId}`);
  }

  /**
   * Obtener reservas por estado
   */
  async findByEstado(estado: string, params?: PaginationParams): Promise<ApiResponse<Reserva[]>> {
    const queryParams = params 
      ? `?page=${params.page}&limit=${params.limit}`
      : '';
    return api.get<Reserva[]>(`${this.endpoint}/estado/${estado}${queryParams}`);
  }

  /**
   * Obtener reservas en rango de fechas
   */
  async findByRangoFechas(fechaInicio: string, fechaFin: string, params?: PaginationParams): Promise<ApiResponse<Reserva[]>> {
    const queryParams = params 
      ? `?page=${params.page}&limit=${params.limit}`
      : '';
    return api.get<Reserva[]>(`${this.endpoint}/fechas?inicio=${fechaInicio}&fin=${fechaFin}${queryParams}`);
  }

  /**
   * Exportar reservas a CSV
   */
  async exportarCSV(eventoId?: number): Promise<Blob> {
    const url = eventoId 
      ? `${this.endpoint}/exportar?eventoId=${eventoId}`
      : `${this.endpoint}/exportar`;
    
    const response = await fetch(`${api.API_BASE_URL}${url}`, {
      method: 'GET',
      headers: api.getHeaders()
    });
    
    if (!response.ok) {
      throw new Error('Error al exportar reservas');
    }
    
    return response.blob();
  }
}

// Exportar instancia única del servicio
export const reservaService = new ReservaService();
