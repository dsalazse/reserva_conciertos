# Reserva Backend - Prisma Version

Backend para sistema de reservas de eventos con arquitectura limpia, patrones SOLID y Prisma ORM.

## Características

- **Node.js 20+** con TypeScript
- **PostgreSQL** con Prisma ORM
- **Arquitectura Limpia** con separación de responsabilidades
- **Patrones SOLID** aplicados
- **Validaciones** con Joi
- **Rate Limiting** para alta concurrencia
- **Redis** para caché y gestión de colas
- **Bull Queue** para procesamiento asíncrono
- **Logging** estructurado
- **Testing** con Jest
- **ESLint** y **Prettier** para código limpio

## Arquitectura

```
src/
├── config/          # Configuración de base de datos (Prisma) y Redis
├── controllers/     # Controladores HTTP
├── interfaces/      # Interfaces de repositorios
├── middleware/      # Middleware de Express
├── repositories/    # Implementación de repositorios con Prisma
├── routes/          # Definición de rutas
├── services/        # Lógica de negocio
├── types/          # Tipos TypeScript (generados por Prisma)
└── utils/          # Utilidades
```

## Instalación

1. Clonar el repositorio
2. Instalar dependencias:
   ```bash
   npm install
   ```

3. Configurar variables de entorno:
   ```bash
   cp .env.example .env
   # Editar .env con tus credenciales
   ```

4. Generar Prisma Client:
   ```bash
   npm run db:generate
   ```

5. Crear la base de datos PostgreSQL

6. Ejecutar migraciones:
   ```bash
   npm run db:migrate
   ```

7. Cargar datos iniciales (opcional):
   ```bash
   npm run db:seed
   ```

## Scripts

- `npm run dev` - Modo desarrollo con hot reload
- `npm run build` - Compilar TypeScript
- `npm start` - Ejecutar en producción
- `npm test` - Ejecutar tests
- `npm run lint` - Verificar código con ESLint
- `npm run lint:fix` - Corregir código con ESLint

### Scripts de Base de Datos (Prisma)

- `npm run db:generate` - Generar Prisma Client
- `npm run db:push` - Sincronizar schema con la base de datos
- `npm run db:migrate` - Ejecutar migraciones
- `npm run db:studio` - Abrir Prisma Studio
- `npm run db:seed` - Cargar datos de prueba
- `npm run db:reset` - Resetear base de datos

## API Endpoints

### Empresas

- `GET /api/empresas` - Listar empresas
- `GET /api/empresas/:id` - Obtener empresa por ID
- `POST /api/empresas` - Crear empresa
- `PUT /api/empresas/:id` - Actualizar empresa
- `DELETE /api/empresas/:id` - Eliminar empresa

### Editor de Escenario

- `POST /api/stage-editor/events/:eventoId/upload-stage` - Subir imagen del escenario
- `POST /api/stage-editor/events/:eventoId/seats/batch` - Agregar asientos en lote
- `POST /api/stage-editor/events/:eventoId/localidad-with-seats` - Crear localidad con asientos
- `GET /api/stage-editor/events/:eventoId/svg` - Generar SVG del escenario
- `PUT /api/stage-editor/seats/positions` - Actualizar posiciones de asientos
- `DELETE /api/stage-editor/seats` - Eliminar asientos

### Reservas

- `POST /api/reservations` - Crear reserva
- `POST /api/reservations/confirm-payment` - Confirmar pago
- `DELETE /api/reservations/:reservationId` - Cancelar reserva
- `GET /api/reservations/:reservationId/status` - Ver estado de reserva
- `GET /api/events/:eventoId/available-seats` - Obtener asientos disponibles

### Health Check

- `GET /health` - Verificar estado del servidor

## Variables de Entorno

```env
# Database (Prisma)
DATABASE_URL="postgresql://postgres:password@localhost:5432/reserva?schema=reserva"

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Server
PORT=3000
NODE_ENV=development

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## Prisma Schema

El schema de Prisma define todas las entidades del sistema:

- **Empresa**: Organizadoras de eventos
- **Evento**: Eventos con fechas y configuración
- **Localidad**: Zonas de precios dentro de eventos
- **Ubicacion**: Asientos individuales con coordenadas
- **TipoUbicacion**: Tipos de elementos (silla, mesa, de pie)
- **Estado**: Estados de las ubicaciones (disponible, reservado, vendido)

## Ventajas de Prisma vs Knex

### Type Safety
- Tipos generados automáticamente
- Autocompletado en IDE
- Validación en tiempo de compilación

### Productividad
- Queries más simples y legibles
- Relaciones automáticas
- Migraciones automáticas

### Performance
- Queries optimizadas
- Connection pooling automático
- Caching inteligente

### Developer Experience
- Prisma Studio para visualización
- Debugging mejorado
- Menos código repetitivo

## Contribución

1. Fork del proyecto
2. Crear feature branch
3. Commit changes
4. Push al branch
5. Crear Pull Request

## Licencia

MIT License
