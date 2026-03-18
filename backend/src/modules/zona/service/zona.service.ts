import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { CreateZonaDto, UpdateZonaDto } from '../../../types';

@Injectable()
export class ZonaService {
  constructor(private prisma: PrismaService) {}

  async create(createZonaDto: CreateZonaDto) {
    // Verificar si el evento existe
    const evento = await this.prisma.evento.findUnique({
      where: { id: createZonaDto.eventoId }
    });

    if (!evento) {
      throw new BadRequestException(`Evento con ID ${createZonaDto.eventoId} no existe`);
    }

    // Si se especifica tipoUbicacion, verificar que exista
    if (createZonaDto.tipoUbicacionId) {
      const tipo = await this.prisma.tipoUbicacion.findUnique({
        where: { id: createZonaDto.tipoUbicacionId }
      });

      if (!tipo) {
        throw new BadRequestException(`Tipo de ubicación con ID ${createZonaDto.tipoUbicacionId} no existe`);
      }
    }

    // Si se especifica superiorId, verificar que exista y pertenezca al mismo evento
    if (createZonaDto.superiorId) {
      const superior = await this.prisma.zona.findUnique({
        where: { id: createZonaDto.superiorId }
      });

      if (!superior || superior.eventoId !== createZonaDto.eventoId) {
        throw new BadRequestException(`Zona superior con ID ${createZonaDto.superiorId} no existe o no pertenece al mismo evento`);
      }
    }

    return this.prisma.zona.create({
      data: createZonaDto,
      include: {
        evento: true,
        tipoUbicacion: true,
        padre: true,
        _count: {
          select: { ubicaciones: true }
        }
      }
    });
  }

  async findAll() {
    return this.prisma.zona.findMany({
      include: {
        evento: true,
        tipoUbicacion: true,
        padre: true,
        _count: {
          select: { ubicaciones: true }
        }
      },
      orderBy: { precioBase: 'asc' }
    });
  }

  async findByEvento(eventoId: number) {
    const evento = await this.prisma.evento.findUnique({
      where: { id: eventoId }
    });

    if (!evento) {
      throw new NotFoundException(`Evento con ID ${eventoId} no encontrado`);
    }

    return this.prisma.zona.findMany({
      where: { eventoId },
      include: {
        tipoUbicacion: true,
        _count: { select: { ubicaciones: true } }
      },
      orderBy: { precioBase: 'asc' }
    });
  }

  async findOne(id: number) {
    const zona = await this.prisma.zona.findUnique({
      where: { id },
      include: {
        evento: true,
        tipoUbicacion: true,
        padre: true,
        hijos: true,
        _count: {
          select: { ubicaciones: true }
        }
      }
    });

    if (!zona) {
      throw new NotFoundException(`Zona con ID ${id} no encontrada`);
    }

    return zona;
  }

  async findUbicaciones(id: number) {
    const zona = await this.prisma.zona.findUnique({
      where: { id }
    });

    if (!zona) {
      throw new NotFoundException(`Zona con ID ${id} no encontrada`);
    }

    return this.prisma.ubicacion.findMany({
      where: { zonaId: id },
      include: {
        tipo: true,
        estado: true
      },
      orderBy: [
        { coordenadaX: 'asc' },
        { coordenadaY: 'asc' }
      ]
    });
  }

  async update(id: number, updateZonaDto: UpdateZonaDto) {
    // Verificar si la zona existe
    const existing = await this.prisma.zona.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new NotFoundException(`Zona con ID ${id} no encontrada`);
    }

    // Validaciones si se actualizan relaciones
    if (updateZonaDto.tipoUbicacionId) {
      const tipo = await this.prisma.tipoUbicacion.findUnique({
        where: { id: updateZonaDto.tipoUbicacionId }
      });

      if (!tipo) {
        throw new BadRequestException(`Tipo de ubicación con ID ${updateZonaDto.tipoUbicacionId} no existe`);
      }
    }

    if (updateZonaDto.superiorId) {
      const superior = await this.prisma.zona.findUnique({
        where: { id: updateZonaDto.superiorId }
      });

      if (!superior || superior.eventoId !== existing.eventoId) {
        throw new BadRequestException(`Zona superior con ID ${updateZonaDto.superiorId} no existe o no pertenece al mismo evento`);
      }
    }

    return this.prisma.zona.update({
      where: { id },
      data: updateZonaDto,
      include: {
        evento: true,
        tipoUbicacion: true,
        padre: true,
        _count: {
          select: { ubicaciones: true }
        }
      }
    });
  }

  async remove(id: number) {
    // Verificar si la zona existe
    const existing = await this.prisma.zona.findUnique({
      where: { id },
      include: {
        _count: {
          select: { ubicaciones: true, hijos: true }
        }
      }
    });

    if (!existing) {
      throw new NotFoundException(`Zona con ID ${id} no encontrada`);
    }

    // No permitir eliminar si tiene ubicaciones o zonas hijas
    if (existing._count.ubicaciones > 0) {
      throw new ConflictException('No se puede eliminar una zona que tiene ubicaciones asociadas');
    }

    if (existing._count.hijos > 0) {
      throw new ConflictException('No se puede eliminar una zona que tiene zonas hijas');
    }

    return this.prisma.zona.delete({
      where: { id }
    });
  }
}