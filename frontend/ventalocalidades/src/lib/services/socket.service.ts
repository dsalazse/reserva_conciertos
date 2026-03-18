import { io, Socket } from 'socket.io-client';
import { writable } from 'svelte/store';

class SocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  // Stores para manejar el estado de la conexión
  public connected = writable(false);
  public connecting = writable(false);
  public error = writable<string | null>(null);

  /**
   * Conecta al servidor WebSocket
   * @param serverUrl URL del servidor Socket.io (opcional, usa PUBLIC_API_URL por defecto)
   */
  connect(serverUrl?: string) {
    if (this.socket?.connected) {
      console.log('🔌 Socket ya conectado');
      return;
    }

    this.connecting.set(true);
    this.error.set(null);

    // Usar la URL del API o la proporcionada
    const url = serverUrl || import.meta.env.PUBLIC_API_URL || 'http://localhost:3000';

    console.log(`🔌 Conectando a Socket.io en: ${url}`);

    this.socket = io(url, {
      transports: ['websocket', 'polling'],
      timeout: 10000,
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: this.reconnectDelay,
      autoConnect: true
    });

    // Event listeners
    this.setupEventListeners();
  }

  /**
   * Configura los event listeners del socket
   */
  private setupEventListeners() {
    if (!this.socket) return;

    // Conexión exitosa
    this.socket.on('connect', () => {
      console.log('✅ Socket conectado:', this.socket?.id);
      this.connected.set(true);
      this.connecting.set(false);
      this.error.set(null);
      this.reconnectAttempts = 0;
    });

    // Desconexión
    this.socket.on('disconnect', (reason) => {
      console.log('❌ Socket desconectado:', reason);
      this.connected.set(false);
      this.connecting.set(false);

      if (reason === 'io server disconnect') {
        // El servidor desconectó al cliente, reconectar manualmente
        this.reconnect();
      }
    });

    // Error de conexión
    this.socket.on('connect_error', (error) => {
      console.error('🔥 Error de conexión Socket:', error.message);
      this.error.set(`Error de conexión: ${error.message}`);
      this.connecting.set(false);
      this.reconnectAttempts++;
    });

    // Reintento de reconexión
    this.socket.on('reconnect_attempt', (attemptNumber) => {
      console.log(`🔄 Intento de reconexión ${attemptNumber}/${this.maxReconnectAttempts}`);
      this.connecting.set(true);
    });

    // Reconexión exitosa
    this.socket.on('reconnect', (attemptNumber) => {
      console.log(`✅ Reconectado después de ${attemptNumber} intentos`);
      this.connected.set(true);
      this.connecting.set(false);
      this.error.set(null);
    });

    // Falló reconexión
    this.socket.on('reconnect_failed', () => {
      console.error('🔥 Fallaron todos los intentos de reconexión');
      this.error.set('No se pudo reconectar al servidor');
      this.connecting.set(false);
    });

    // Eventos personalizados del backend
    this.socket.on('seat_updated', (data) => {
      console.log('🪑 Asiento actualizado:', data);
      // Emitir evento global para que otros componentes lo escuchen
      window.dispatchEvent(new CustomEvent('seat_updated', { detail: data }));
    });
  }

  /**
   * Intenta reconectar manualmente
   */
  private reconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      setTimeout(() => {
        this.socket?.connect();
      }, this.reconnectDelay * this.reconnectAttempts);
    }
  }

  /**
   * Desconecta del servidor WebSocket
   */
  disconnect() {
    if (this.socket) {
      console.log('🔌 Desconectando Socket...');
      this.socket.disconnect();
      this.socket = null;
      this.connected.set(false);
      this.connecting.set(false);
    }
  }

  /**
   * Solicita bloquear un asiento
   * @param seatId ID del asiento a bloquear
   * @param eventoId ID del evento
   */
  requestSeatLock(seatId: number, eventoId: number) {
    if (!this.socket?.connected) {
      console.warn('⚠️ Socket no conectado. No se puede bloquear asiento');
      return false;
    }

    console.log(`🔒 Solicitando bloqueo del asiento ${seatId} para evento ${eventoId}`);
    this.socket.emit('request_seat_lock', { seatId, eventoId });
    return true;
  }

  /**
   * Libera un asiento bloqueado
   * @param seatId ID del asiento a liberar
   * @param eventoId ID del evento
   */
  releaseSeat(seatId: number, eventoId: number) {
    if (!this.socket?.connected) {
      console.warn('⚠️ Socket no conectado. No se puede liberar asiento');
      return false;
    }

    console.log(`🔓 Liberando asiento ${seatId} para evento ${eventoId}`);
    this.socket.emit('release_seat', { seatId, eventoId });
    return true;
  }

  /**
   * Verifica si el socket está conectado
   */
  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  /**
   * Obtiene el ID del socket actual
   */
  getSocketId(): string | undefined {
    return this.socket?.id;
  }

  /**
   * Escucha eventos personalizados
   * @param event Nombre del evento
   * @param callback Función callback
   */
  on(event: string, callback: (data: any) => void) {
    this.socket?.on(event, callback);
  }

  /**
   * Deja de escuchar eventos personalizados
   * @param event Nombre del evento
   * @param callback Función callback
   */
  off(event: string, callback?: (data: any) => void) {
    if (callback) {
      this.socket?.off(event, callback);
    } else {
      this.socket?.off(event);
    }
  }

  /**
   * Emite eventos personalizados
   * @param event Nombre del evento
   * @param data Datos a enviar
   */
  emit(event: string, data: any) {
    this.socket?.emit(event, data);
  }
}

// Exportar instancia singleton
export const socketService = new SocketService();

// Exportar stores para uso en componentes Svelte
export { connected, connecting, error } from './socket.service';
