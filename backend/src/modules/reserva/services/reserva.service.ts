import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { CreateReservaDto } from '../dto/create-reserva.dto';

@Injectable()
export class ReservaService {
  constructor(private prisma: PrismaService) {}

  async create(createReservaDto: CreateReservaDto) {
    // Verificar si el evento existe
    const evento = await this.prisma.evento.findUnique({
      where: { id: createReservaDto.eventoId }
    });

    if (!evento) {
      throw new BadRequestException(`Evento con ID ${createReservaDto.eventoId} no existe`);
    }

    // Verificar si el cliente existe
    const cliente = await this.prisma.cliente.findUnique({
      where: { id: createReservaDto.clienteId }
    });

    if (!cliente) {
      throw new BadRequestException(`Cliente con ID ${createReservaDto.clienteId} no existe`);
    }

    // Verificar si las ubicaciones existen y están disponibles
    const ubicaciones = await this.prisma.ubicacion.findMany({
      where: {
        id: { in: createReservaDto.ubicacionesIds },
        eventoId: createReservaDto.eventoId,
        estadoId: 1 // 1 = Disponible
      }
    });

    if (ubicaciones.length !== createReservaDto.ubicacionesIds.length) {
      throw new BadRequestException('Algunas ubicaciones no existen o no están disponibles');
    }

    // Calcular total basado en las zonas de las ubicaciones
    const zonas = await this.prisma.zona.findMany({
      where: {
        id: { in: ubicaciones.map(u => u.zonaId) }
      }
    });

    let total = 0;
    const preciosPorZona = new Map<number, number>();
    
    zonas.forEach(zona => {
      preciosPorZona.set(zona.id, parseFloat(zona.precioBase));
    });

    ubicaciones.forEach(ubicacion => {
      const precio = preciosPorZona.get(ubicacion.zonaId) || 0;
      total += precio;
    });

    // Crear la reserva y actualizar estados en una transacción
    const result = await this.prisma.$transaction(async (tx) => {
      // Crear reserva
      const reserva = await tx.reserva.create({
        data: {
          eventoId: createReservaDto.eventoId,
          clienteId: createReservaDto.clienteId,
          transaccionId: createReservaDto.transaccionId,
          total,
          estado: 'PENDIENTE'
        },
        include: {
          evento: true,
          cliente: true
        }
      });

      // Actualizar estados de las ubicaciones a Reservado (2)
      await tx.ubicacion.updateMany({
        where: {
          id: { in: createReservaDto.ubicacionesIds }
        },
        data: {
          estadoId: 2 // 2 = Reservado
        }
      });

      // Crear registros de reserva-ubicacion
      await tx.reservaUbicacion.createMany({
        data: createReservaDto.ubicacionesIds.map(ubicacionId => ({
          reservaId: reserva.id,
          ubicacionId
        }))
      });

      return reserva;
    });

    return result;
  }

  async findAll(params: { page: number; limit: number }) {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const [reservas, total] = await Promise.all([
      this.prisma.reserva.findMany({
        skip,
        take: limit,
        include: {
          evento: true,
          cliente: true,
          transaccion: true,
          _count: {
            select: { ubicaciones: true }
          }
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.reserva.count(),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      success: true,
      data: reservas,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async findOne(id: number) {
    const reserva = await this.prisma.reserva.findUnique({
      where: { id },
      include: {
        evento: true,
        cliente: true,
        transaccion: true,
        ubicaciones: {
          include: {
            zona: true,
            tipo: true,
            estado: true
          }
        }
      }
    });

    if (!reserva) {
      throw new NotFoundException(`Reserva con ID ${id} no encontrada`);
    }

    return reserva;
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

    const [reservas, total] = await Promise.all([
      this.prisma.reserva.findMany({
        where: { eventoId },
        skip,
        take: limit,
        include: {
          cliente: true,
          transaccion: true,
          _count: {
            select: { ubicaciones: true }
          }
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.reserva.count({
        where: { eventoId },
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      success: true,
      data: reservas,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async findByCliente(clienteId: number, params: { page: number; limit: number }) {
    const cliente = await this.prisma.cliente.findUnique({
      where: { id: clienteId }
    });

    if (!cliente) {
      throw new NotFoundException(`Cliente con ID ${clienteId} no encontrado`);
    }

    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const [reservas, total] = await Promise.all([
      this.prisma.reserva.findMany({
        where: { clienteId },
        skip,
        take: limit,
        include: {
          evento: true,
          transaccion: true,
          _count: {
            select: { ubicaciones: true }
          }
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.reserva.count({
        where: { clienteId },
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      success: true,
      data: reservas,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async confirmar(id: number) {
    const reserva = await this.prisma.reserva.findUnique({
      where: { id },
      include: {
        ubicaciones: true
      }
    });

    if (!reserva) {
      throw new NotFoundException(`Reserva con ID ${id} no encontrada`);
    }

    if (reserva.estado !== 'PENDIENTE') {
      throw new BadRequestException('Solo se pueden confirmar reservas en estado PENDIENTE');
    }

    return this.prisma.$transaction(async (tx) => {
      // Actualizar estado de la reserva
      const reservaActualizada = await tx.reserva.update({
        where: { id },
        data: { estado: 'CONFIRMADA' },
        include: {
          evento: true,
          cliente: true,
          _count: {
            select: { ubicaciones: true }
          }
        }
      });

      // Actualizar estado de las ubicaciones a Vendido (3)
      await tx.ubicacion.updateMany({
        where: {
          id: { in: reserva.ubicaciones.map(u => u.id) }
        },
        data: {
          estadoId: 3 // 3 = Vendido
        }
      });

      return reservaActualizada;
    });
  }

  async cancelar(id: number, motivo?: string) {
    const reserva = await this.prisma.reserva.findUnique({
      where: { id },
      include: {
        ubicaciones: true
      }
    });

    if (!reserva) {
      throw new NotFoundException(`Reserva con ID ${id} no encontrada`);
    }

    if (reserva.estado === 'CANCELADA') {
      throw new BadRequestException('La reserva ya está cancelada');
    }

    return this.prisma.$transaction(async (tx) => {
      // Actualizar estado de la reserva
      const reservaActualizada = await tx.reserva.update({
        where: { id },
        data: { 
          estado: 'CANCELADA',
          motivoCancelacion: motivo || 'Cancelado por sistema'
        },
        include: {
          evento: true,
          cliente: true,
          _count: {
            select: { ubicaciones: true }
          }
        }
      });

      // Actualizar estado de las ubicaciones a Disponible (1)
      await tx.ubicacion.updateMany({
        where: {
          id: { in: reserva.ubicaciones.map(u => u.id) }
        },
        data: {
          estadoId: 1 // 1 = Disponible
        }
      });

      return reservaActualizada;
    });
  }

  async remove(id: number) {
    // Verificar si la reserva existe
    const existing = await this.prisma.reserva.findUnique({
      where: { id },
      include: {
        ubicaciones: true
      }
    });

    if (!existing) {
      throw new NotFoundException(`Reserva con ID ${id} no encontrada`);
    }

    // Solo permitir eliminar reservas canceladas
    if (existing.estado !== 'CANCELADA') {
      throw new ConflictException('Solo se pueden eliminar reservas canceladas');
    }

    return this.prisma.$transaction(async (tx) => {
      // Eliminar relaciones reserva-ubicacion
      await tx.reservaUbicacion.deleteMany({
        where: { reservaId: id }
      });

      // Eliminar reserva
      return tx.reserva.delete({
        where: { id }
      });
    });
  }

  async bloquearAsientos(eventoId: number, ubicacionesIds: number[], clienteId: number) {
    // Verificar si el evento existe
    const evento = await this.prisma.evento.findUnique({
      where: { id: eventoId }
    });

    if (!evento) {
      throw new BadRequestException(`Evento con ID ${eventoId} no existe`);
    }

    // Verificar si las ubicaciones existen y están disponibles
    const ubicaciones = await this.prisma.ubicacion.findMany({
      where: {
        id: { in: ubicacionesIds },
        eventoId,
        estadoId: 1 // 1 = Disponible
      }
    });

    if (ubicaciones.length !== ubicacionesIds.length) {
      throw new BadRequestException('Algunas ubicaciones no existen o no están disponibles');
    }

    // Actualizar estados a Reservado (2)
    const result = await this.prisma.ubicacion.updateMany({
      where: {
        id: { in: ubicacionesIds }
      },
      data: {
        estadoId: 2 // 2 = Reservado
      }
    });

    return {
      success: true,
      message: `Se bloquearon ${result.count} asientos`,
      blockedSeats: result.count
    };
  }

  async liberarAsientos(eventoId: number, ubicacionesIds: number[]) {
    // Verificar si el evento existe
    const evento = await this.prisma.evento.findUnique({
      where: { id: eventoId }
    });

    if (!evento) {
      throw new BadRequestException(`Evento con ID ${eventoId} no existe`);
    }

    // Actualizar estados a Disponible (1)
    const result = await this.prisma.ubicacion.updateMany({
      where: {
        id: { in: ubicacionesIds },
        eventoId
      },
      data: {
        estadoId: 1 // 1 = Disponible
      }
    });

    return {
      success: true,
      message: `Se liberaron ${result.count} asientos`,
      releasedSeats: result.count
    };
  }
}