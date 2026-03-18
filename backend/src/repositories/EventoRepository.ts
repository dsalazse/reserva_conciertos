import { PrismaClient } from '@prisma/client';
import { Evento, CreateEventoDto, UpdateEventoDto, PaginationParams, PaginatedResponse } from '@/types';
import { IEventoRepository } from '@/interfaces/IEventoRepository';

export class EventoRepository implements IEventoRepository {
  constructor(private prisma: PrismaClient) {}

  async create(data: CreateEventoDto): Promise<Evento> {
    return await this.prisma.evento.create({
      data,
    });
  }

  async findById(id: number): Promise<Evento | null> {
    return await this.prisma.evento.findUnique({
      where: { id },
    });
  }

  async findAll(params: PaginationParams): Promise<PaginatedResponse<Evento>> {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const [eventos, total] = await Promise.all([
      this.prisma.evento.findMany({
        skip,
        take: limit,
        orderBy: {
          fechaEvento: 'desc',
        },
      }),
      this.prisma.evento.count(),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      success: true,
      data: eventos,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async findByEmpresaId(empresaId: number, params: PaginationParams): Promise<PaginatedResponse<Evento>> {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const [eventos, total] = await Promise.all([
      this.prisma.evento.findMany({
        where: { empresaId },
        skip,
        take: limit,
        orderBy: {
          fechaEvento: 'desc',
        },
      }),
      this.prisma.evento.count({
        where: { empresaId },
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      success: true,
      data: eventos,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async update(id: number, data: UpdateEventoDto): Promise<Evento | null> {
    try {
      return await this.prisma.evento.update({
        where: { id },
        data,
      });
    } catch (error) {
      return null;
    }
  }

  async delete(id: number): Promise<boolean> {
    try {
      await this.prisma.evento.delete({
        where: { id },
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  async exists(id: number): Promise<boolean> {
    const evento = await this.prisma.evento.findUnique({
      where: { id },
      select: { id: true },
    });
    return !!evento;
  }

  async findByIdWithRelations(id: number): Promise<Evento | null> {
    return await this.prisma.evento.findUnique({
      where: { id },
      include: {
        empresa: true,
        zonas: true,
        ubicaciones: {
          include: {
            zona: true,
            tipo: true,
            estado: true,
          },
        },
      },
    });
  }
}
