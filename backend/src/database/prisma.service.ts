import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    super({
      log: ['error', 'warn'],
    });
  }

  async onModuleInit() {
    // Se ejecuta al arrancar la aplicación
    await this.$connect();
  }

  async onModuleDestroy() {
    // Se ejecuta al cerrar la app (muy importante en Linux para no dejar procesos zombies)
    await this.$disconnect();
  }
}