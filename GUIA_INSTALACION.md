# Guía Completa de Instalación y Ejecución - Sistema de Reserva de Conciertos

## 📋 Resumen del Proyecto

Esta aplicación es un sistema completo de reserva de conciertos que consiste en:
- **Backend**: API REST con NestJS, TypeScript, PostgreSQL y Prisma ORM
- **Frontend**: Aplicación web con SvelteKit y TailwindCSS

## 🛠️ Requisitos Previos

### Software Necesario
1. **Node.js** versión 20.0.0 o superior
2. **npm** versión 11.6.0 o superior
3. **PostgreSQL** versión 13 o superior
4. **Redis** versión 6 o superior
5. **Git** para clonar el repositorio

### Verificación de Versiones
```bash
node --version    # Debe ser >= 20.0.0
npm --version     # Debe ser >= 11.6.0
psql --version    # Debe ser >= 13.0
redis-server --version  # Debe ser >= 6.0
```

## 📥 Paso 1: Descargar el Proyecto

### Opción A: Clonar desde Git (si tienes acceso al repositorio)
```bash
git clone <URL_DEL_REPOSITORIO>
cd reserva_conciertos
```

### Opción B: Descargar y descomprimir
1. Descarga el archivo ZIP del proyecto
2. Descomprime en la carpeta de tu preferencia
3. Abre una terminal en esa carpeta

## 🏗️ Paso 2: Configurar la Base de Datos PostgreSQL

### 2.1 Instalar PostgreSQL (si no lo tienes)

#### En Ubuntu/Debian:
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

#### En macOS con Homebrew:
```bash
brew install postgresql
brew services start postgresql
```

#### En Windows:
1. Descarga e instala PostgreSQL desde https://www.postgresql.org/download/windows/
2. Durante la instalación, anota la contraseña que configures para el usuario `postgres`

### 2.2 Crear la Base de Datos
```bash
# Acceder a PostgreSQL
sudo -u postgres psql

# Crear la base de datos
CREATE DATABASE reserva;

# Crear usuario (opcional, si quieres un usuario específico)
CREATE USER reserva_user WITH PASSWORD 'tu_contraseña';
GRANT ALL PRIVILEGES ON DATABASE reserva TO reserva_user;

# Salir de PostgreSQL
\q
```

### 2.3 Verificar la Conexión
```bash
psql -h localhost -U postgres -d reserva
# Si creaste un usuario específico:
# psql -h localhost -U reserva_user -d reserva
```

## 🔴 Paso 3: Configurar Redis

### 3.1 Instalar Redis

#### En Ubuntu/Debian:
```bash
sudo apt install redis-server
sudo systemctl start redis-server
sudo systemctl enable redis-server
```

#### En macOS con Homebrew:
```bash
brew install redis
brew services start redis
```

#### En Windows:
Redis no es oficialmente compatible con Windows. Usa WSL o Docker:
```bash
# Con WSL
sudo apt update
sudo apt install redis-server
sudo service redis-server start
```

### 3.2 Verificar Redis
```bash
redis-cli ping
# Debe responder: PONG
```

## 🔧 Paso 4: Configurar el Backend

### 4.1 Instalar Dependencias del Backend
```bash
cd backend
npm install
```

### 4.2 Configurar Variables de Entorno
```bash
# Copiar el archivo de ejemplo
cp .env.example .env
```

Edita el archivo `.env` con tu configuración:
```env
# Servidor
PORT=3000
NODE_ENV=development

# Base de Datos PostgreSQL
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/postgres?schema=reserva"
# Si usaste otro usuario/contraseña:
# DATABASE_URL="postgresql://reserva_user:tu_contraseña@localhost:5432/reserva?schema=reserva"

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# URL del Frontend
FRONTEND_URL="http://localhost:5173"

# Configuración de archivos
UPLOAD_DIR="./uploads/mapas"
MAX_FILE_SIZE=5242880

# Configuración de throttling
THROTTLE_TTL=60000
THROTTLE_LIMIT=100
THROTTLE_RESERVA_TTL=30000
THROTTLE_RESERVA_LIMIT=5

# Tiempo máximo de reserva
RESERVA_TIEMPO_MAXIMO=5000

# URLs públicas
PUBLIC_API_URL=http://localhost:3000
PUBLIC_SOCKET_URL=http://localhost:3000
PUBLIC_FRONTEND_URL=http://localhost:5173

# Configuración de la app
PUBLIC_APP_NAME=Reserva de Conciertos
PUBLIC_APP_VERSION=1.0.0
PUBLIC_DEV_MODE=true
PUBLIC_DEBUG_MODE=true
```

### 4.3 Generar Prisma Client
```bash
npm run db:generate
```

### 4.4 Ejecutar Migraciones de la Base de Datos
```bash
npm run db:migrate
```

### 4.5 Cargar Datos Iniciales (Opcional)
```bash
npm run db:seed
```

## 🎨 Paso 5: Configurar el Frontend

### 5.1 Instalar Dependencias del Frontend
```bash
cd ../frontend/ventalocalidades
npm install
```

### 5.2 Configurar Variables de Entorno del Frontend
Crea un archivo `.env` en `frontend/ventalocalidades/`:
```env
VITE_API_URL=http://localhost:3000
VITE_SOCKET_URL=http://localhost:3000
```

## 🚀 Paso 6: Ejecutar la Aplicación

### 6.1 Iniciar el Backend
Abre una terminal y ejecuta:
```bash
cd backend
npm run dev
```
El backend iniciará en http://localhost:3000

### 6.2 Iniciar el Frontend
Abre otra terminal y ejecuta:
```bash
cd frontend/ventalocalidades
npm run dev
```
El frontend iniciará en http://localhost:5173

## ✅ Paso 7: Verificar la Instalación

### 7.1 Verificar Backend
Abre http://localhost:3000/health en tu navegador o ejecuta:
```bash
curl http://localhost:3000/health
```
Deberías ver una respuesta JSON con el estado del servidor.

### 7.2 Verificar Frontend
Abre http://localhost:5173 en tu navegador. Deberías ver la interfaz de la aplicación.

### 7.3 Probar la API
```bash
# Probar creación de empresa
curl -X POST http://localhost:3000/api/empresas \
  -H "Content-Type: application/json" \
  -d '{"nombre": "Empresa de Prueba"}'

# Listar empresas
curl http://localhost:3000/api/empresas
```

## 🔧 Herramientas Útiles

### Prisma Studio (Visualizador de Base de Datos)
```bash
cd backend
npm run db:studio
```
Abre http://localhost:5555 para visualizar y editar los datos de la base de datos.

### Verificar Logs
- **Backend**: Los logs aparecen directamente en la terminal donde ejecutaste `npm run dev`
- **Frontend**: Los logs aparecen en la terminal y en las herramientas de desarrollador del navegador

## 🐛 Solución de Problemas Comunes

### Problema: "Error conectando a PostgreSQL"
**Solución:**
1. Verifica que PostgreSQL esté corriendo: `sudo systemctl status postgresql`
2. Verifica las credenciales en el archivo `.env`
3. Asegúrate que la base de datos `reserva` existe

### Problema: "Redis no responde"
**Solución:**
1. Verifica que Redis esté corriendo: `redis-cli ping`
2. Reinicia Redis: `sudo systemctl restart redis-server`

### Problema: "Puerto ya está en uso"
**Solución:**
```bash
# Encontrar el proceso usando el puerto
lsof -i :3000  # Para backend
lsof -i :5173  # Para frontend

# Matar el proceso
kill -9 <PID>
```

### Problema: "Error: Cannot find module"
**Solución:**
```bash
cd backend
rm -rf node_modules package-lock.json
npm install
```

### Problema: "Error de permisos en la base de datos"
**Solución:**
```bash
# Concede permisos al usuario
sudo -u postgres psql
GRANT ALL PRIVILEGES ON DATABASE reserva TO tu_usuario;
\q
```

## 📁 Estructura del Proyecto

```
reserva_conciertos
├── backend/                    # API REST con NestJS
│   ├── src/                   # Código fuente
│   │   ├── controllers/       # Controladores HTTP
│   │   ├── services/         # Lógica de negocio
│   │   ├── repositories/     # Acceso a datos con Prisma
│   │   ├── routes/           # Definición de rutas
│   │   └── middleware/       # Middleware
│   ├── prisma/               # Schema y migraciones
│   ├── uploads/              # Archivos subidos
│   ├── .env                  # Variables de entorno
│   └── package.json          # Dependencias
├── frontend/
│   └── ventalocalidades/     # Aplicación SvelteKit
│       ├── src/              # Código fuente
│       ├── static/           # Archivos estáticos
│       ├── .env              # Variables de entorno
│       └── package.json      # Dependencias
└── GUIA_INSTALACION.md       # Este archivo
```

## 🎯 Próximos Pasos

1. **Explora la API**: Usa Postman o Insomnia para probar los endpoints
2. **Revisa el código**: Familiarízate con la estructura del proyecto
3. **Personaliza**: Modifica los estilos y funcionalidades según necesites
4. **Despliega**: Cuando estés listo, considera desplegar en producción

## 📚 Recursos Adicionales

- [Documentación de NestJS](https://docs.nestjs.com/)
- [Documentación de Prisma](https://www.prisma.io/docs/)
- [Documentación de SvelteKit](https://kit.svelte.dev/)
- [Documentación de TailwindCSS](https://tailwindcss.com/docs)

## 🆘 Soporte

Si encuentras problemas:
1. Revisa la sección de solución de problemas
2. Verifica los logs en la terminal
3. Asegúrate que todos los requisitos previos estén instalados
4. Confirma que las variables de entorno estén configuradas correctamente

---

¡Listo! Ahora tienes el sistema de reserva de conciertos funcionando en tu máquina local. 🎉
