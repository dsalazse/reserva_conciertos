import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateEventoDto, UpdateEventoDto } from '../../types';

@Injectable()
export class EventoService {
  constructor(private prisma: PrismaService) {}

  async create(createEventoDto: CreateEventoDto) {
    // Verificar si la empresa existe
    const empresa = await this.prisma.empresa.findUnique({
      where: { id: createEventoDto.empresaId }
    });

    if (!empresa) {
      throw new BadRequestException(`Empresa con ID ${createEventoDto.empresaId} no existe`);
    }

    // Validar fecha del evento (no puede ser en el pasado)
    const fechaEvento = new Date(createEventoDto.fechaEvento);
    if (fechaEvento < new Date()) {
      throw new BadRequestException('La fecha del evento no puede ser anterior a la fecha actual');
    }

    return this.prisma.evento.create({
      data: {
        nombre: createEventoDto.nombre,
        fechaEvento,
        mapaSvgPath: createEventoDto.mapaSvgPath,
        empresa: { connect: { id: createEventoDto.empresaId } }
      },
      include: {
        empresa: true,
        _count: {
          select: { ubicaciones: true }
        }
      }
    });
  }

  async findAll() {
    return this.prisma.evento.findMany({
      include: {
        empresa: true,
        _count: {
          select: { ubicaciones: true }
        }
      },
      orderBy: { fechaEvento: 'asc' }
    });
  }

  async findAllByEmpresa(empresaId: number) {
    return this.prisma.evento.findMany({
      where: { empresaId },
      include: { zonas: true }
    });
  }

  async findOne(id: number) {
    const evento = await this.prisma.evento.findUnique({
      where: { id },
      include: {
        empresa: true,
        zonas: {
          include: {
            tipoUbicacion: true,
            _count: {
              select: { ubicaciones: true }
            }
          }
        },
        _count: {
          select: { ubicaciones: true }
        }
      }
    });

    if (!evento) {
      throw new NotFoundException(`Evento con ID ${id} no encontrado`);
    }

    return evento;
  }

  async findZonas(id: number) {
    const evento = await this.prisma.evento.findUnique({
      where: { id }
    });

    if (!evento) {
      throw new NotFoundException(`Evento con ID ${id} no encontrado`);
    }

    return this.prisma.zona.findMany({
      where: { eventoId: id },
      include: {
        tipoUbicacion: true,
        _count: {
          select: { ubicaciones: true }
        }
      },
      orderBy: { precioBase: 'asc' }
    });
  }

  async findUbicaciones(id: number) {
    const evento = await this.prisma.evento.findUnique({
      where: { id }
    });

    if (!evento) {
      throw new NotFoundException(`Evento con ID ${id} no encontrado`);
    }

    return this.prisma.ubicacion.findMany({
      where: { eventoId: id },
      include: {
        zona: true,
        tipo: true,
        estado: true
      },
      orderBy: [
        { coordenadaX: 'asc' },
        { coordenadaY: 'asc' }
      ]
    });
  }

  async update(id: number, updateEventoDto: UpdateEventoDto) {
    // Verificar si el evento existe
    const existing = await this.prisma.evento.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new NotFoundException(`Evento con ID ${id} no encontrado`);
    }

    // Si se está actualizando la empresa, verificar que exista
    if (updateEventoDto.empresaId) {
      const empresa = await this.prisma.empresa.findUnique({
        where: { id: updateEventoDto.empresaId }
      });

      if (!empresa) {
        throw new BadRequestException(`Empresa con ID ${updateEventoDto.empresaId} no existe`);
      }
    }

    // Si se está actualizando la fecha, validar que no sea pasada
    if (updateEventoDto.fechaEvento) {
      const fechaEvento = new Date(updateEventoDto.fechaEvento);
      if (fechaEvento < new Date()) {
        throw new BadRequestException('La fecha del evento no puede ser anterior a la fecha actual');
      }
    }

    return this.prisma.evento.update({
      where: { id },
      data: updateEventoDto,
      include: {
        empresa: true,
        _count: {
          select: { ubicaciones: true }
        }
      }
    });
  }

  async remove(id: number) {
    // Verificar si el evento existe
    const existing = await this.prisma.evento.findUnique({
      where: { id },
      include: {
        _count: {
          select: { ubicaciones: true }
        }
      }
    });

    if (!existing) {
      throw new NotFoundException(`Evento con ID ${id} no encontrado`);
    }

    // No permitir eliminar si tiene ubicaciones asociadas
    if (existing._count.ubicaciones > 0) {
      throw new ConflictException('No se puede eliminar un evento que tiene ubicaciones asociadas');
    }

    return this.prisma.evento.delete({
      where: { id }
    });
  }

  async findDisponibles() {
    return this.prisma.evento.findMany({
      where: { disponible: true, fechaEvento: { gte: new Date() } },
      orderBy: { fechaEvento: 'asc' }
    });
  }
}