import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { UbicacionService } from '../service/ubicacion.service';

@Controller('ubicaciones')
export class UbicacionController {
  constructor(private readonly ubicacionService: UbicacionService) {}

  @Get('mapa/:eventoId')
  async getMapaData(@Param('eventoId', ParseIntPipe) eventoId: number) {
    // Retorna solo coordenadas y estado para aligerar la carga del socket/api
    return this.ubicacionService.findMinifiedByEvento(eventoId);
  }
}