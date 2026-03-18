import { Controller, Get, Post, Body, Patch, Param, Delete, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { ReservaService } from './services/reserva.service';
import { CreateReservaDto } from './dto/create-reserva.dto';

@Controller('reservas')
export class ReservaController {
  constructor(private readonly reservaService: ReservaService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createReservaDto: CreateReservaDto) {
    return this.reservaService.create(createReservaDto);
  }

  @Get()
  findAll(@Query('page') page?: string, @Query('limit') limit?: string) {
    const pageNum = page ? parseInt(page) : 1;
    const limitNum = limit ? parseInt(limit) : 50;
    return this.reservaService.findAll({ page: pageNum, limit: limitNum });
  }

  @Get('evento/:eventoId')
  findByEvento(@Param('eventoId') eventoId: string, @Query('page') page?: string, @Query('limit') limit?: string) {
    const pageNum = page ? parseInt(page) : 1;
    const limitNum = limit ? parseInt(limit) : 50;
    return this.reservaService.findByEvento(+eventoId, { page: pageNum, limit: limitNum });
  }

  @Get('cliente/:clienteId')
  findByCliente(@Param('clienteId') clienteId: string, @Query('page') page?: string, @Query('limit') limit?: string) {
    const pageNum = page ? parseInt(page) : 1;
    const limitNum = limit ? parseInt(limit) : 50;
    return this.reservaService.findByCliente(+clienteId, { page: pageNum, limit: limitNum });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.reservaService.findOne(+id);
  }

  @Patch(':id/confirmar')
  confirmar(@Param('id') id: string) {
    return this.reservaService.confirmar(+id);
  }

  @Patch(':id/cancelar')
  cancelar(@Param('id') id: string, @Body('motivo') motivo?: string) {
    return this.reservaService.cancelar(+id, motivo);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.reservaService.remove(+id);
  }

  @Post('bloquear-asientos')
  bloquearAsientos(@Body() data: { eventoId: number, ubicacionesIds: number[], clienteId: number }) {
    return this.reservaService.bloquearAsientos(data.eventoId, data.ubicacionesIds, data.clienteId);
  }

  @Post('liberar-asientos')
  liberarAsientos(@Body() data: { eventoId: number, ubicacionesIds: number[] }) {
    return this.reservaService.liberarAsientos(data.eventoId, data.ubicacionesIds);
  }
}
