import { Controller, Get, Post, Body, Patch, Param, Delete, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { UbicacionService } from './service/ubicacion.service';
import { CreateUbicacionDto, UpdateUbicacionDto } from '../../types';

@Controller('ubicaciones')
export class UbicacionController {
  constructor(private readonly ubicacionService: UbicacionService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createUbicacionDto: CreateUbicacionDto) {
    return this.ubicacionService.create(createUbicacionDto);
  }

  @Get()
  findAll(@Query('page') page?: string, @Query('limit') limit?: string) {
    const pageNum = page ? parseInt(page) : 1;
    const limitNum = limit ? parseInt(limit) : 50;
    return this.ubicacionService.findAll({ page: pageNum, limit: limitNum });
  }

  @Get('evento/:eventoId')
  findByEvento(@Param('eventoId') eventoId: string, @Query('page') page?: string, @Query('limit') limit?: string) {
    const pageNum = page ? parseInt(page) : 1;
    const limitNum = limit ? parseInt(limit) : 50;
    return this.ubicacionService.findByEvento(+eventoId, { page: pageNum, limit: limitNum });
  }

  @Get('zona/:zonaId')
  findByZona(@Param('zonaId') zonaId: string, @Query('page') page?: string, @Query('limit') limit?: string) {
    const pageNum = page ? parseInt(page) : 1;
    const limitNum = limit ? parseInt(limit) : 50;
    return this.ubicacionService.findByZonaId(+zonaId, { page: pageNum, limit: limitNum });
  }

  @Get('mapa/:eventoId')
  getMapaData(@Param('eventoId') eventoId: string) {
    return this.ubicacionService.findMinifiedByEvento(+eventoId);
  }

  @Get('disponibles/:eventoId')
  findDisponibles(@Param('eventoId') eventoId: string) {
    return this.ubicacionService.findAvailableUbicaciones(+eventoId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.ubicacionService.findById(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUbicacionDto: UpdateUbicacionDto) {
    return this.ubicacionService.update(+id, updateUbicacionDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.ubicacionService.remove(+id);
  }

  @Patch(':id/estado')
  updateEstado(@Param('id') id: string, @Body('estadoId') estadoId: number) {
    return this.ubicacionService.updateEstado(+id, estadoId);
  }
}
