import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { CreateUbicacionDto, UpdateUbicacionDto } from '../../../types';

@Injectable()
export class UbicacionService {
  constructor(private prisma: PrismaService) {}

  async create(createUbicacionDto: CreateUbicacionDto) {
    // Verificar si el evento existe
    const evento = await this.prisma.evento.findUnique({
      where: { id: createUbicacionDto.eventoId }
    });

    if (!evento) {
      throw new BadRequestException(`Evento con ID ${createUbicacionDto.eventoId} no existe`);
    }

    // Verificar si la zona existe y pertenece al evento
    const zona = await this.prisma.zona.findUnique({
      where: { id: createUbicacionDto.zonaId }
    });

    if (!zona || zona.eventoId !== createUbicacionDto.eventoId) {
      throw new BadRequestException(`Zona con ID ${createUbicacionDto.zonaId} no existe o no pertenece al evento`);
    }

    // Si se especifica tipo, verificar que exista
    if (createUbicacionDto.tipoId) {
      const tipo = await this.prisma.tipoUbicacion.findUnique({
        where: { id: createUbicacionDto.tipoId }
      });

      if (!tipo) {
        throw new BadRequestException(`Tipo de ubicación con ID ${createUbicacionDto.tipoId} no existe`);
      }
    }

    // Verificar que no exista una ubicación en las mismas coordenadas para el mismo evento
    const existing = await this.prisma.ubicacion.findFirst({
      where: {
        eventoId: createUbicacionDto.eventoId,
        coordenadaX: createUbicacionDto.coordenadaX,
        coordenadaY: createUbicacionDto.coordenadaY
      }
    });

    if (existing) {
      throw new ConflictException('Ya existe una ubicación en estas coordenadas para este evento');
    }

    return this.prisma.ubicacion.create({
      data: {
        ...createUbicacionDto,
        estadoId: 1, // 1 = Disponible por defecto
      },
      include: {
        zona: true,
        evento: true,
        tipo: true,
        estado: true
      }
    });
  }

  async findAll(params: { page: number; limit: number }) {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const [ubicaciones, total] = await Promise.all([
      this.prisma.ubicacion.findMany({
        skip,
        take: limit,
        include: {
          zona: true,
          evento: true,
          tipo: true,
          estado: true
        },
        orderBy: {
          id: 'asc',
        },
      }),
      this.prisma.ubicacion.count(),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      success: true,
      data: ubicaciones,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async findById(id: number) {
    const ubicacion = await this.prisma.ubicacion.findUnique({
      where: { id },
      include: {
        zona: true,
        evento: true,
        tipo: true,
        estado: true
      }
    });

    if (!ubicacion) {
      throw new NotFoundException(`Ubicación con ID ${id} no encontrada`);
    }

    return ubicacion;
  }

  async findByEvento(eventoId: number, params: { page: number; limit: number }) {
    const evento = await this.prisma.evento.findUnique({
      where: { id: eventoId }
    });

    if (!evento) {
      throw new NotFoundException(`Evento con ID ${eventoId} no encontrado`);
    }

    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const [ubicaciones, total] = await Promise.all([
      this.prisma.ubicacion.findMany({
        where: { eventoId },
        skip,
        take: limit,
        include: {
          zona: true,
          tipo: true,
          estado: true
        },
        orderBy: [
          { coordenadaX: 'asc' },
          { coordenadaY: 'asc' },
        ],
      }),
      this.prisma.ubicacion.count({
        where: { eventoId },
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      success: true,
      data: ubicaciones,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async findByZonaId(zonaId: number, params: { page: number; limit: number }) {
    const zona = await this.prisma.zona.findUnique({
      where: { id: zonaId }
    });

    if (!zona) {
      throw new NotFoundException(`Zona con ID ${zonaId} no encontrada`);
    }

    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const [ubicaciones, total] = await Promise.all([
      this.prisma.ubicacion.findMany({
        where: { zonaId },
        skip,
        take: limit,
        include: {
          zona: true,
          tipo: true,
          estado: true
        },
        orderBy: [
          { coordenadaX: 'asc' },
          { coordenadaY: 'asc' },
        ],
      }),
      this.prisma.ubicacion.count({
        where: { zonaId },
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      success: true,
      data: ubicaciones,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async findMinifiedByEvento(eventoId: number) {
    const evento = await this.prisma.evento.findUnique({
      where: { id: eventoId }
    });

    if (!evento) {
      throw new NotFoundException(`Evento con ID ${eventoId} no encontrado`);
    }

    return this.prisma.ubicacion.findMany({
      where: { eventoId },
      select: {
        id: true,
        coordenadaX: true,
        coordenadaY: true,
        estadoId: true,
        zonaId: true,
        etiqueta: true
      },
      orderBy: [
        { coordenadaX: 'asc' },
        { coordenadaY: 'asc' }
      ]
    });
  }

  async findAvailableUbicaciones(eventoId: number) {
    const evento = await this.prisma.evento.findUnique({
      where: { id: eventoId }
    });

    if (!evento) {
      throw new NotFoundException(`Evento con ID ${eventoId} no encontrado`);
    }

    return this.prisma.ubicacion.findMany({
      where: { 
        eventoId,
        estadoId: 1 // 1 = Disponible
      },
      include: {
        zona: true,
        tipo: true
      },
      orderBy: [
        { coordenadaX: 'asc' },
        { coordenadaY: 'asc' }
      ]
    });
  }

  async update(id: number, updateUbicacionDto: UpdateUbicacionDto) {
    // Verificar si la ubicación existe
    const existing = await this.prisma.ubicacion.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new NotFoundException(`Ubicación con ID ${id} no encontrada`);
    }

    // Validaciones si se actualizan relaciones
    if (updateUbicacionDto.zonaId) {
      const zona = await this.prisma.zona.findUnique({
        where: { id: updateUbicacionDto.zonaId }
      });

      if (!zona || zona.eventoId !== existing.eventoId) {
        throw new BadRequestException(`Zona con ID ${updateUbicacionDto.zonaId} no existe o no pertenece al mismo evento`);
      }
    }

    if (updateUbicacionDto.tipoId) {
      const tipo = await this.prisma.tipoUbicacion.findUnique({
        where: { id: updateUbicacionDto.tipoId }
      });

      if (!tipo) {
        throw new BadRequestException(`Tipo de ubicación con ID ${updateUbicacionDto.tipoId} no existe`);
      }
    }

    return this.prisma.ubicacion.update({
      where: { id },
      data: updateUbicacionDto,
      include: {
        zona: true,
        evento: true,
        tipo: true,
        estado: true
      }
    });
  }

  async remove(id: number) {
    // Verificar si la ubicación existe
    const existing = await this.prisma.ubicacion.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new NotFoundException(`Ubicación con ID ${id} no encontrada`);
    }

    return this.prisma.ubicacion.delete({
      where: { id }
    });
  }

  async updateEstado(id: number, estadoId: number) {
    // Verificar si la ubicación existe
    const existing = await this.prisma.ubicacion.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new NotFoundException(`Ubicación con ID ${id} no encontrada`);
    }

    // Verificar si el estado existe
    const estado = await this.prisma.estado.findUnique({
      where: { id: estadoId }
    });

    if (!estado) {
      throw new BadRequestException(`Estado con ID ${estadoId} no existe`);
    }

    return this.prisma.ubicacion.update({
      where: { id },
      data: { estadoId },
      include: {
        zona: true,
        tipo: true,
        estado: true
      }
    });
  }

  async findByIdWithRelations(id: number) {
    return this.prisma.ubicacion.findUnique({
      where: { id },
      include: {
        zona: true,
        evento: true,
        tipo: true,
        estado: true,
      },
    });
  }

  async updateMany(ids: number[], data: UpdateUbicacionDto) {
    const result = await this.prisma.ubicacion.updateMany({
      where: {
        id: {
          in: ids,
        },
      },
      data,
    });
    return result.count;
  }

  async findManyByIds(ids: number[]) {
    return this.prisma.ubicacion.findMany({
      where: {
        id: {
          in: ids,
        },
      },
      include: {
        zona: true,
        tipo: true,
        estado: true,
      },
    });
  }
}