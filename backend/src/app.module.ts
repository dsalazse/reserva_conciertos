import { Module } from '@nestjs/common';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';
import Redis from 'ioredis';

// --- Módulos Base ---
import { DatabaseModule } from './database/database.module';

// --- Nuevos Módulos del Esquema Optimizado ---
import { EmpresaModule } from './modules/empresa/empresa.module';
import { EventoModule } from './modules/evento/evento.module';
import { ZonaModule } from './modules/zona/zona.module';
import { UbicacionModule } from './modules/ubicacion/ubicacion.module';
import { ReservaModule } from './modules/reserva/reserva.module';

@Module({
  imports: [
    // 1. Configuración Global de Variables de Entorno
    ConfigModule.forRoot({ isGlobal: true }),

    // 2. Protección contra ataques DDoS y Fuerza Bruta (Optimizado con Redis)
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        throttlers: [
          {
            ttl: config.get<number>('THROTTLE_TTL', 60000),
            limit: config.get<number>('THROTTLE_LIMIT', 100),
          },
        ],
        storage: new ThrottlerStorageRedisService(
          new Redis({
            host: config.get('REDIS_HOST', 'localhost'),
            port: config.get<number>('REDIS_PORT', 6379),
            // password: config.get('REDIS_PASSWORD'),
          }),
        ),
      }),
    }),

    // 3. Conexión a Base de Datos (Prisma)
    DatabaseModule,

    // 4. Módulos de Negocio (El nuevo esquema)
    EmpresaModule,
    EventoModule,
    ZonaModule,
    UbicacionModule,
    ReservaModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}