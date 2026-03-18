import { Controller, Post, Body } from '@nestjs/common';
import { ReservaService } from '../services/reserva.service';
import { CreateReservaDto } from '../dto/create-reserva.dto';

@Controller('reservas')
export class ReservaController {
  constructor(private readonly reservaService: ReservaService) {}

  @Post()
  async crearReserva(@Body() createReservaDto: CreateReservaDto) {
    return this.reservaService.reservarUbicacion(createReservaDto);
  }
}