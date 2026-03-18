import { PrismaClient } from '@prisma/client';
import { Empresa, CreateEmpresaDto, UpdateEmpresaDto, PaginationParams, PaginatedResponse } from '@/types';
import { IEmpresaRepository } from '@/interfaces/IEmpresaRepository';

export class EmpresaRepository implements IEmpresaRepository {
  constructor(private prisma: PrismaClient) {}

  async create(data: CreateEmpresaDto): Promise<Empresa> {
    return await this.prisma.empresa.create({
      data,
    });
  }

  async findById(id: number): Promise<Empresa | null> {
    return await this.prisma.empresa.findUnique({
      where: { id },
    });
  }

  async findAll(params: PaginationParams): Promise<PaginatedResponse<Empresa>> {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const [empresas, total] = await Promise.all([
      this.prisma.empresa.findMany({
        skip,
        take: limit,
        orderBy: {
          id: 'asc',
        },
      }),
      this.prisma.empresa.count(),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      success: true,
      data: empresas,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async update(id: number, data: UpdateEmpresaDto): Promise<Empresa | null> {
    try {
      return await this.prisma.empresa.update({
        where: { id },
        data,
      });
    } catch (error) {
      return null;
    }
  }

  async delete(id: number): Promise<boolean> {
    try {
      await this.prisma.empresa.delete({
        where: { id },
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  async exists(id: number): Promise<boolean> {
    const empresa = await this.prisma.empresa.findUnique({
      where: { id },
      select: { id: true },
    });
    return !!empresa;
  }

  async findByIdWithRelations(id: number): Promise<Empresa | null> {
    return await this.prisma.empresa.findUnique({
      where: { id },
      include: {
        eventos: {
          include: {
            zonas: true,
            ubicaciones: true,
          },
        },
      },
    });
  }
}
