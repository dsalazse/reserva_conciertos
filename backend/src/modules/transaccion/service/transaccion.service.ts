import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';

@Injectable()
export class TransaccionService {
  constructor(private prisma: PrismaService) {}

  async procesarReserva(clienteId: number, eventoId: number, sillasIds: number[]) {
    return this.prisma.$transaction(async (tx: any) => {
      // 1. Validar disponibilidad
      const sillasDisponibles = await tx.ubicacion.findMany({
        where: { id: { in: sillasIds.map(id => BigInt(id)) }, estadoId: 1 },
      });

      if (sillasDisponibles.length !== sillasIds.length) {
        throw new BadRequestException('Algunas sillas ya no están disponibles');
      }

      // 2. Crear Transacción
      const transaccion = await tx.transaccion.create({
        data: { clienteId, eventoId, estadoPago: 'PENDIENTE' }
      });

      // 3. Actualizar Sillas
      await tx.ubicacion.updateMany({
        where: { id: { in: sillasIds.map(id => BigInt(id)) } },
        data: { estadoId: 2, transaccionId: transaccion.id }
      });

      return transaccion;
    });
  }
}