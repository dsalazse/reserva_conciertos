import { PrismaClient } from '@prisma/client';
import { Ubicacion, CreateUbicacionDto, UpdateUbicacionDto, PaginationParams, PaginatedResponse } from '@/types';
import { IUbicacionRepository } from '@/interfaces/IUbicacionRepository';

export class UbicacionRepository implements IUbicacionRepository {
  constructor(private prisma: PrismaClient) {}

  async create(data: CreateUbicacionDto): Promise<Ubicacion> {
    return await this.prisma.ubicacion.create({
      data: {
        ...data,
        estadoId: 1, // 1 = Disponible por defecto
      },
    });
  }

  async findById(id: number): Promise<Ubicacion | null> {
    return await this.prisma.ubicacion.findUnique({
      where: { id },
    });
  }

  async findAll(params: PaginationParams): Promise<PaginatedResponse<Ubicacion>> {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const [ubicaciones, total] = await Promise.all([
      this.prisma.ubicacion.findMany({
        skip,
        take: limit,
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

  async findByEventoId(eventoId: number, params: PaginationParams): Promise<PaginatedResponse<Ubicacion>> {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const [ubicaciones, total] = await Promise.all([
      this.prisma.ubicacion.findMany({
        where: { eventoId },
        skip,
        take: limit,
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

  async findByZonaId(zonaId: number, params: PaginationParams): Promise<PaginatedResponse<Ubicacion>> {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const [ubicaciones, total] = await Promise.all([
      this.prisma.ubicacion.findMany({
        where: { zonaId },
        skip,
        take: limit,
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

  async findByEstado(estadoId: number, params: PaginationParams): Promise<PaginatedResponse<Ubicacion>> {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const [ubicaciones, total] = await Promise.all([
      this.prisma.ubicacion.findMany({
        where: { estadoId },
        skip,
        take: limit,
        orderBy: {
          id: 'asc',
        },
      }),
      this.prisma.ubicacion.count({
        where: { estadoId },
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

  async update(id: number, data: UpdateUbicacionDto): Promise<Ubicacion | null> {
    try {
      return await this.prisma.ubicacion.update({
        where: { id },
        data,
      });
    } catch (error) {
      return null;
    }
  }

  async delete(id: number): Promise<boolean> {
    try {
      await this.prisma.ubicacion.delete({
        where: { id },
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  async exists(id: number): Promise<boolean> {
    const ubicacion = await this.prisma.ubicacion.findUnique({
      where: { id },
      select: { id: true },
    });
    return !!ubicacion;
  }

  async updateEstado(id: number, estadoId: number): Promise<boolean> {
    try {
      await this.prisma.ubicacion.update({
        where: { id },
        data: { estadoId },
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  async findAvailableUbicaciones(eventoId: number): Promise<Ubicacion[]> {
    return await this.prisma.ubicacion.findMany({
      where: {
        eventoId,
        estadoId: 1, // 1 = Disponible
      },
      orderBy: [
        { coordenadaX: 'asc' },
        { coordenadaY: 'asc' },
      ],
    });
  }

  async findByIdWithRelations(id: number): Promise<Ubicacion | null> {
    return await this.prisma.ubicacion.findUnique({
      where: { id },
      include: {
        zona: true,
        evento: true,
        tipo: true,
        estado: true,
      },
    });
  }

  async updateMany(ids: number[], data: UpdateUbicacionDto): Promise<number> {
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

  async findManyByIds(ids: number[]): Promise<Ubicacion[]> {
    return await this.prisma.ubicacion.findMany({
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
