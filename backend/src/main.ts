import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { AppModule } from './app.module';
import contentParser from '@fastify/multipart';
import { ConfigService } from '@nestjs/config'; // 1. Importar el servicio

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter()
  );

  // 2. Extraer la instancia de ConfigService de la aplicación
  const configService = app.get(ConfigService);

  // 3. Leer las variables de entorno (con valores por defecto por seguridad)
  const port = configService.get<number>('PORT', 3000);
  const frontendUrl = configService.get<string>('FRONTEND_URL', 'http://localhost:5173');
  const apiUrl = configService.get<string>('PUBLIC_API_URL', 'http://localhost:3000');

  // 4. Configurar CORS dinámicamente
  app.enableCors({
    origin: [frontendUrl, apiUrl], // Ahora usa las variables del .env
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'Origin', 'User-Agent', 'DNT', 'Cache-Control', 'X-Mx-ReqToken', 'Keep-Alive', 'X-Requested-With', 'If-Modified-Since']
  });

  // Registrar soporte para subida de archivos (Multipart)
  await app.register(contentParser);

  // 5. Iniciar el servidor en el puerto dinámico
  await app.listen(port, '0.0.0.0');
  
  console.log(`🚀 ¡Servidor Fastify corriendo`);
  console.log(`📡 Escuchando en el puerto: ${port}`);
  console.log(`🛡️  CORS habilitado para: ${frontendUrl}`);
}
bootstrap();