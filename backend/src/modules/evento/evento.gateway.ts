import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
})
export class EventsGateway {
  @WebSocketServer()
  server!: Server;

  @SubscribeMessage('request_seat_lock')
  handleSeatLock(@MessageBody() data: { seatId: number, eventoId: number }) {
    // Aquí iría tu lógica con Redis para bloquear
    console.log(`Cliente pide bloquear silla ${data.seatId}`);

    // Simular respuesta exitosa a TODOS los clientes
    this.server.emit('seat_updated', { id: data.seatId, status: 'ocupado' });
  }
}