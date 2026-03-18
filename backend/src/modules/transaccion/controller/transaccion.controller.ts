import { Controller, Post, Body } from '@nestjs/common';
import { TransaccionService } from '../service/transaccion.service';

@Controller('transacciones')
export class TransaccionController {
  constructor(private readonly transaccionService: TransaccionService) {}

  @Post('reservar')
  async crearReserva(@Body() data: { clienteId: number, eventoId: number, sillasIds: number[] }) {
    return this.transaccionService.procesarReserva(data.clienteId, data.eventoId, data.sillasIds);
  }
}