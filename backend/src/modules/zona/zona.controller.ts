import { Controller, Get, Post, Body, Patch, Param, Delete, HttpCode, HttpStatus } from '@nestjs/common';
import { ZonaService } from './service/zona.service';
import { CreateZonaDto, UpdateZonaDto } from '../../types';

@Controller('zonas')
export class ZonaController {
  constructor(private readonly zonaService: ZonaService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createZonaDto: CreateZonaDto) {
    return this.zonaService.create(createZonaDto);
  }

  @Get()
  findAll() {
    return this.zonaService.findAll();
  }

  @Get('evento/:eventoId')
  findByEvento(@Param('eventoId') eventoId: string) {
    return this.zonaService.findByEvento(+eventoId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.zonaService.findOne(+id);
  }

  @Get(':id/ubicaciones')
  findUbicaciones(@Param('id') id: string) {
    return this.zonaService.findUbicaciones(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateZonaDto: UpdateZonaDto) {
    return this.zonaService.update(+id, updateZonaDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.zonaService.remove(+id);
  }
}
