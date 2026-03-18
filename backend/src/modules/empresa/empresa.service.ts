import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateEmpresaDto, UpdateEmpresaDto } from '../../types';

@Injectable()
export class EmpresaService {
  constructor(private prisma: PrismaService) {}

  async create(createEmpresaDto: CreateEmpresaDto) {
    // Verificar si ya existe una empresa con el mismo nombre
    const existing = await this.prisma.empresa.findFirst({
      where: { nombre: createEmpresaDto.nombre }
    });

    if (existing) {
      throw new ConflictException('Ya existe una empresa con ese nombre');
    }

    return this.prisma.empresa.create({
      data: createEmpresaDto
    });
  }

  async findAll() {
    return this.prisma.empresa.findMany({
      include: {
        _count: {
          select: { eventos: true }
        }
      }
    });
  }

  async findOne(id: number) {
    const empresa = await this.prisma.empresa.findUnique({
      where: { id },
      include: {
        eventos: {
          include: {
            _count: {
              select: { ubicaciones: true }
            }
          }
        }
      }
    });

    if (!empresa) {
      throw new NotFoundException(`Empresa con ID ${id} no encontrada`);
    }

    return empresa;
  }

  async findEventos(id: number) {
    const empresa = await this.prisma.empresa.findUnique({
      where: { id }
    });

    if (!empresa) {
      throw new NotFoundException(`Empresa con ID ${id} no encontrada`);
    }

    return this.prisma.evento.findMany({
      where: { empresaId: id },
      include: {
        _count: {
          select: { ubicaciones: true }
        }
      },
      orderBy: { fechaEvento: 'desc' }
    });
  }

  async update(id: number, updateEmpresaDto: UpdateEmpresaDto) {
    // Verificar si la empresa existe
    const existing = await this.prisma.empresa.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new NotFoundException(`Empresa con ID ${id} no encontrada`);
    }

    // Si se está actualizando el nombre, verificar que no esté en uso
    if (updateEmpresaDto.nombre) {
      const nameConflict = await this.prisma.empresa.findFirst({
        where: { 
          nombre: updateEmpresaDto.nombre,
          id: { not: id }
        }
      });

      if (nameConflict) {
        throw new ConflictException('Ya existe otra empresa con ese nombre');
      }
    }

    return this.prisma.empresa.update({
      where: { id },
      data: updateEmpresaDto
    });
  }

  async remove(id: number) {
    // Verificar si la empresa existe
    const existing = await this.prisma.empresa.findUnique({
      where: { id },
      include: {
        _count: {
          select: { eventos: true }
        }
      }
    });

    if (!existing) {
      throw new NotFoundException(`Empresa con ID ${id} no encontrada`);
    }

    // No permitir eliminar si tiene eventos asociados
    if (existing._count.eventos > 0) {
      throw new ConflictException('No se puede eliminar una empresa que tiene eventos asociados');
    }

    return this.prisma.empresa.delete({
      where: { id }
    });
  }
}
