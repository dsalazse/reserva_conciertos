import { writable, derived } from 'svelte/store';
import { browser } from '$app/environment';

// Types para las respuestas de la API
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiError {
  message: string;
  statusCode: number;
  error?: string;
}

// Configuración base de la API
export const API_BASE_URL = browser ? import.meta.env.VITE_API_URL || 'http://localhost:3000' : '';

// Store para estado de carga global
export const loading = writable(false);
export const error = writable<ApiError | null>(null);

// Store para configuración de autenticación (si se necesita en el futuro)
export const auth = writable({
  token: null as string | null,
  user: null as any | null
});

// Headers base para las peticiones
export function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  const token = browser ? localStorage.getItem('auth_token') : null;
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
}

// Función base para peticiones HTTP
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  if (!browser) {
    throw new Error('API requests can only be made in the browser');
  }

  loading.set(true);
  error.set(null);

  try {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        ...getHeaders(),
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw {
        message: data.message || 'Error en la petición',
        statusCode: response.status,
        error: data.error,
      };
    }

    return data;
  } catch (err) {
    const apiError = err as ApiError;
    error.set(apiError);
    throw apiError;
  } finally {
    loading.set(false);
  }
}

// Métodos HTTP específicos
export const api = {
  get: <T>(endpoint: string) => apiRequest<T>(endpoint),
  post: <T>(endpoint: string, data?: any) =>
    apiRequest<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    }),
  put: <T>(endpoint: string, data: any) =>
    apiRequest<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  patch: <T>(endpoint: string, data?: any) =>
    apiRequest<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    }),
  delete: <T>(endpoint: string) =>
    apiRequest<T>(endpoint, {
      method: 'DELETE',
    }),
};

// Store derivado para saber si hay un error activo
export const hasError = derived(error, ($error) => $error !== null);

// Función para limpiar errores
export function clearError() {
  error.set(null);
}

// Función para manejar errores de forma centralizada
export function handleApiError(err: any): string {
  if (err?.message) {
    return err.message;
  }
  if (typeof err === 'string') {
    return err;
  }
  return 'Error desconocido. Por favor, inténtalo de nuevo.';
}
