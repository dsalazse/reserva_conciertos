# Arquitectura del Sistema - Reserva de Conciertos

## 📋 Visión General

Este documento describe la arquitectura del sistema de reserva de conciertos utilizando el modelo C4 (Context, Containers, Components, Code) para proporcionar una visión clara y estructurada del sistema.

---

## 🏢 Nivel 1: Contexto del Sistema (System Context)

### Descripción General
El Sistema de Reserva de Conciertos es una plataforma web que permite a los organizadores de eventos gestionar la venta de localidades para conciertos y eventos en vivo, y a los usuarios finales reservar y comprar localidades de manera interactiva.

### Actores Externos
- **Organizadores de Eventos**: Empresas o personas que crean y gestionan eventos
- **Clientes**: Usuarios finales que compran localidades para eventos
- **Administradores del Sistema**: Personal técnico que mantiene la plataforma

### Sistema Externo
- **Pasarelas de Pago**: Sistemas externos para procesamiento de pagos (integración futura)
- **Servicios de Email**: Para notificaciones y confirmaciones (integración futura)

```mermaid
graph TB
    subgraph "Sistema Externo"
        OP[Organizadores de Eventos]
        C[Clientes]
        ADM[Administradores]
        PP[Pasarelas de Pago]
        SE[Servicios de Email]
    end
    
    subgraph "Sistema de Reserva de Conciertos"
        SRC[Sistema Reserva Conciertos]
    end
    
    OP --> SRC
    C --> SRC
    ADM --> SRC
    SRC --> PP
    SRC --> SE
```

---

## 📦 Nivel 2: Contenedores (Containers)

### Arquitectura General
El sistema sigue una arquitectura de servicios con dos contenedores principales:

#### 1. Backend API - NestJS
- **Tecnología**: Node.js + NestJS + TypeScript
- **Responsabilidades**: 
  - API REST para gestión de eventos, reservas y usuarios
  - Lógica de negocio centralizada
  - Gestión de base de datos
  - WebSocket para actualizaciones en tiempo real
- **Base de Datos**: PostgreSQL con Prisma ORM
- **Cache**: Redis para sesiones y throttling

#### 2. Frontend Web - SvelteKit
- **Tecnología**: SvelteKit + TailwindCSS
- **Responsabilidades**:
  - Interfaz de usuario para reserva de localidades
  - Visualización interactiva de mapas de eventos
  - Gestión del carrito de compras
  - Comunicación en tiempo real via WebSockets

```mermaid
graph TB
    subgraph "Frontend Web"
        WEB[Aplicación SvelteKit]
        WS[WebSocket Client]
    end
    
    subgraph "Backend API"
        API[API REST NestJS]
        WSS[WebSocket Server]
        AUTH[Servicio Autenticación]
        BIZ[Lógica de Negocio]
    end
    
    subgraph "Infraestructura"
        PG[(PostgreSQL)]
        REDIS[(Redis Cache)]
        FILES[Almacenamiento Archivos]
    end
    
    WEB <--> API
    WS <--> WSS
    API --> AUTH
    API --> BIZ
    BIZ --> PG
    API --> REDIS
    API --> FILES
```

---

## 🧩 Nivel 3: Componentes (Components)

### Backend Components

#### 1. Módulo de Empresas
- **EmpresaController**: Endpoints REST para gestión de empresas
- **EmpresaService**: Lógica de negocio para empresas
- **EmpresaRepository**: Acceso a datos de empresas

#### 2. Módulo de Eventos
- **EventoController**: Gestión de eventos y configuración
- **EventoService**: Lógica de eventos y mapas SVG
- **EventoRepository**: Persistencia de eventos

#### 3. Módulo de Zonas
- **ZonaController**: Gestión de zonas y precios
- **ZonaService**: Lógica de jerarquía de zonas
- **ZonaRepository**: Acceso a datos de zonas

#### 4. Módulo de Ubicaciones
- **UbicacionController**: Gestión masiva de localidades
- **UbicacionService**: Lógica de coordenadas y estados
- **UbicacionRepository**: Optimizado para consultas espaciales

#### 5. Módulo de Reservas
- **ReservaController**: Proceso de reserva y compra
- **ReservaService**: Lógica de transacciones y bloqueo
- **ReservaRepository**: Gestión de transacciones

#### 6. Componentes Transversales
- **DatabaseModule**: Conexión y gestión de Prisma
- **ThrottlingModule**: Protección contra sobrecarga
- **WebSocketModule**: Comunicación en tiempo real
- **FileUploadModule**: Gestión de mapas SVG

### Frontend Components

#### 1. Layout Components
- **Header**: Navegación principal
- **Sidebar**: Menú lateral de navegación
- **Footer**: Información del sistema

#### 2. Event Components
- **EventoList**: Listado de eventos disponibles
- **EventoDetail**: Vista detallada de evento
- **MapaInteractivo**: Visualización SVG interactiva
- **SelectorLocalidades**: Componente de selección

#### 3. Reservation Components
- **CarritoCompras**: Gestión de localidades seleccionadas
- **FormularioCliente**: Datos del comprador
- **ProcesoPago**: Flujo de pago
- **ConfirmacionReserva**: Resumen y confirmación

#### 4. Utility Components
- **LoadingIndicator**: Estados de carga
- **ErrorBoundary**: Manejo de errores
- **NotificationSystem**: Notificaciones al usuario

```mermaid
graph TB
    subgraph "Backend Components"
        subgraph "Business Modules"
            EC[Empresa Module]
            EV[Evento Module]
            Z[Zona Module]
            U[Ubicacion Module]
            R[Reserva Module]
        end
        
        subgraph "Cross-cutting"
            DB[Database Module]
            TH[Throttling Module]
            WS[WebSocket Module]
            FU[File Upload Module]
        end
    end
    
    subgraph "Frontend Components"
        subgraph "Layout"
            H[Header]
            S[Sidebar]
            F[Footer]
        end
        
        subgraph "Event Management"
            EL[Event List]
            ED[Event Detail]
            MI[Interactive Map]
            SL[Seat Selector]
        end
        
        subgraph "Reservation"
            CC[Shopping Cart]
            CF[Customer Form]
            PP[Payment Process]
            RC[Reservation Confirmation]
        end
    end
    
    EC --> DB
    EV --> DB
    Z --> DB
    U --> DB
    R --> DB
    
    EL --> API
    ED --> API
    MI --> WS
    SL --> WS
    CC --> API
    CF --> API
    PP --> API
```

---

## 💻 Nivel 4: Código (Code)

### Estructura del Backend

```
backend/src/
├── app.module.ts                    # Módulo raíz
├── main.ts                          # Punto de entrada
├── common/                          # Utilidades compartidas
│   ├── decorators/                  # Decoradores personalizados
│   ├── filters/                     # Filtros de excepción
│   └── pipes/                       # Pipes de transformación
├── config/                          # Configuración
├── database/                        # Conexión a base de datos
│   ├── database.module.ts
│   └── prisma.service.ts
├── interfaces/                      # Contratos de datos
├── modules/                         # Módulos de negocio
│   ├── empresa/                     # Gestión de empresas
│   │   ├── empresa.controller.ts
│   │   ├── empresa.service.ts
│   │   ├── empresa.repository.ts
│   │   └── dto/
│   ├── evento/                      # Gestión de eventos
│   │   ├── evento.controller.ts
│   │   ├── evento.service.ts
│   │   ├── evento.repository.ts
│   │   └── dto/
│   ├── zona/                        # Gestión de zonas
│   ├── ubicacion/                   # Gestión de localidades
│   └── reserva/                     # Gestión de reservas
├── repositories/                    # Repositorios base
└── utils/                          # Utilidades
```

### Estructura del Frontend

```
frontend/ventalocalidades/src/
├── app.html                         # Plantilla principal
├── app.css                          # Estilos globales
├── routes/                          # Páginas de la aplicación
│   ├── +layout.svelte              # Layout principal
│   ├── +page.svelte                # Página de inicio
│   ├── eventos/                    # Sección de eventos
│   ├── reserva/                    # Flujo de reserva
│   └── admin/                      # Panel administrativo
├── lib/                            # Componentes y utilidades
│   ├── components/                 # Componentes reutilizables
│   │   ├── ui/                    # Componentes base UI
│   │   ├── forms/                 # Formularios
│   │   └── layout/                # Componentes de layout
│   ├── stores/                    # Estado global
│   ├── utils/                     # Funciones utilitarias
│   └── types/                     # Definiciones TypeScript
└── static/                        # Assets estáticos
```

---

## 🔄 Patrones de Diseño y Arquitectura

### Patrones Implementados

#### 1. Clean Architecture
- **Capa de Presentación**: Controllers y endpoints REST
- **Capa de Negocio**: Services con lógica de negocio
- **Capa de Datos**: Repositories con Prisma ORM
- **Capa de Dominio**: Entidades y DTOs

#### 2. Repository Pattern
- Abstracción del acceso a datos
- Facilita testing y cambios de base de datos
- Centraliza la lógica de consultas

#### 3. Dependency Injection
- Inyección de dependencias via NestJS
- Facilita el testing unitario
- Desacopla componentes

#### 4. Observer Pattern
- WebSockets para actualizaciones en tiempo real
- Notificación de cambios en disponibilidad
- Sincronización entre múltiples clientes

### Principios SOLID Aplicados

- **S**: Cada módulo tiene una única responsabilidad
- **O**: Módulos abiertos a extensión, cerrados a modificación
- **L**: Interfaces específicas para cada cliente
- **I**: Dependencias abstraídas mediante interfaces
- **D**: Dependencias invertidas hacia abstracciones

---

## 🗄️ Modelo de Datos

### Entidades Principales

#### Empresa
- Organizadores de eventos
- Relación 1:N con Eventos

#### Evento
- Información del concierto
- Configuración de mapa SVG
- Relación 1:N con Zonas y Ubicaciones

#### Zona
- Definición de áreas de precio
- Jerarquía de zonas (padre/hijo)
- Relación 1:N con Ubicaciones

#### Ubicacion
- Localidades individuales
- Coordenadas X,Y para mapa
- Estados de disponibilidad

#### Transaccion
- Registro de compras
- Relación N:M con Ubicaciones

#### Cliente
- Información de compradores
- Relación 1:N con Transacciones

### Optimizaciones de Base de Datos

- **Índices Compuestos**: Para consultas de disponibilidad
- **Tipos de Datos Optimizados**: REAL para coordenadas
- **Particionamiento**: Por eventos para manejo masivo
- **Cache en Redis**: Para consultas frecuentes

---

## 🔌 Integraciones y Comunicación

### Comunicación Frontend-Backend

#### REST API
- **Protocolo**: HTTP/HTTPS
- **Formato**: JSON
- **Autenticación**: JWT (futuro)
- **Rate Limiting**: Redis-based throttling

#### WebSockets
- **Propósito**: Actualizaciones en tiempo real
- **Eventos**: Cambio de disponibilidad, reservas concurrentes
- **Librería**: Socket.IO

### Integraciones Externas

#### Pasarelas de Pago (Planeado)
- **Stripe**: Para procesamiento de tarjetas
- **PayPal**: Pagos internacionales
- **Mercado Pago**: Pagos locales

#### Servicios de Email (Planeado)
- **SendGrid**: Email transaccional
- **Amazon SES**: Escalabilidad alta

---

## 🚀 Despliegue y Escalabilidad

### Arquitectura de Despliegue

#### Desarrollo
- **Backend**: Local con Docker Compose
- **Frontend**: Servidor de desarrollo Vite
- **Base de Datos**: PostgreSQL local
- **Cache**: Redis local

#### Producción (Planeado)
- **Backend**: Contenedores Docker en Kubernetes
- **Frontend**: CDN + Hosting estático
- **Base de Datos**: PostgreSQL gestionado
- **Cache**: Redis Cluster

### Estrategias de Escalabilidad

#### Escalabilidad Horizontal
- Múltiples instancias del backend
- Balanceador de carga (NGINX)
- Sesiones en Redis (sticky sessions)

#### Escalabilidad Vertical
- Optimización de consultas SQL
- Cache de resultados frecuentes
- Compresión de respuestas

#### Monitoreo
- Logs estructurados con Winston
- Métricas de rendimiento
- Alertas de error rate

---

## 🔒 Seguridad

### Medidas de Seguridad Implementadas

#### Backend
- **Rate Limiting**: Protección contra DDoS
- **Input Validation**: Class-validator y DTOs
- **SQL Injection Prevention**: Prisma ORM
- **CORS**: Configuración restrictiva

#### Frontend
- **XSS Prevention**: Sanitización de datos
- **CSRF Protection**: Tokens de seguridad
- **Content Security Policy**: Headers de seguridad

### Mejoras de Seguridad (Planeadas)

- **Autenticación JWT**: Para usuarios y admin
- **OAuth 2.0**: Integración con proveedores
- **Encriptación**: Datos sensibles
- **Auditoría**: Logs de acciones críticas

---

## 📊 Rendimiento y Optimización

### Optimizaciones de Backend

#### Base de Datos
- **Índices Estratégicos**: Para consultas críticas
- **Connection Pooling**: Prisma connection pool
- **Query Optimization**: Consultas N+1 prevenidas

#### Cache
- **Redis**: Sesiones y throttling
- **Application Cache**: Datos frecuentes
- **CDN**: Para assets estáticos

### Optimizaciones de Frontend

#### Bundle Optimization
- **Tree Shaking**: Eliminación de código muerto
- **Code Splitting**: Carga bajo demanda
- **Minificación**: Reducción de tamaño

#### Runtime Performance
- **Virtual Scrolling**: Para listas grandes
- **Debouncing**: En búsquedas y filtros
- **Lazy Loading**: Imágenes y componentes

---

## 🧪 Testing y Calidad

### Estrategia de Testing

#### Backend
- **Unit Tests**: Jest para lógica de negocio
- **Integration Tests**: Pruebas de endpoints
- **E2E Tests**: Flujos completos de usuario

#### Frontend
- **Component Tests**: Pruebas unitarias de componentes
- **Integration Tests**: Interacción entre componentes
- **E2E Tests**: Playwright para flujos completos

### Calidad de Código
- **ESLint**: Linting de código
- **Prettier**: Formateo consistente
- **TypeScript**: Tipado estricto
- **Husky**: Pre-commit hooks

---

## 🔄 Flujo de Arquitectura

### Flujo de Reserva Típico

```mermaid
sequenceDiagram
    participant C as Cliente
    participant F as Frontend
    participant B as Backend
    participant DB as PostgreSQL
    participant R as Redis
    participant WS as WebSocket

    C->>F: Selecciona evento
    F->>B: GET /api/eventos/:id
    B->>DB: Consulta evento y zonas
    B->>F: Retorna datos del evento
    
    C->>F: Selecciona localidades
    F->>WS: Socket: seleccionar_localidades
    WS->>R: Bloqueo temporal
    WS->>F: Confirmación bloqueo
    
    C->>F: Completa formulario
    F->>B: POST /api/reservas
    B->>DB: Crea transacción
    B->>DB: Actualiza estados
    B->>R: Libera bloqueos
    B->>WS: Notifica cambio
    B->>F: Confirmación reserva
    
    F->>C: Muestra confirmación
```

---

## 📈 Métricas y KPIs

### Métricas Técnicas
- **Response Time**: < 200ms para API
- **Uptime**: > 99.9%
- **Error Rate**: < 0.1%
- **Concurrent Users**: 1000+

### Métricas de Negocio
- **Tasa de Conversión**: % de visitas que compran
- **Tiempo de Reserva**: Duración promedio del proceso
- **Abandono de Carrito**: % de reservas no completadas
- **Ocupación**: % de localidades vendidas por evento

---

## 🛣️ Roadmap Arquitectónico

### Corto Plazo (1-3 meses)
- Implementación de autenticación JWT
- Integración con pasarela de pago
- Sistema de notificaciones email
- Dashboard administrativo

### Mediano Plazo (3-6 meses)
- Microservicios para pagos y notificaciones
- Sistema de caché distribuido
- Análisis de datos y reportes
- Mobile app (React Native)

### Largo Plazo (6+ meses)
- Arquitectura de eventos (Event Sourcing)
- Sistema de recomendación ML
- Multi-tenant para múltiples empresas
- Streaming para eventos virtuales

---

## 📚 Referencias y Estándares

### Estándares Seguidos
- **OpenAPI 3.0**: Documentación de API
- **RFC 7231**: HTTP/1.1 Semántica
- **ISO 8601**: Formatos de fecha/hora
- **WCAG 2.1**: Accesibilidad web

### Mejores Prácticas
- **12-Factor App**: Metodología de desarrollo
- **Clean Code**: Principios de código limpio
- **Domain-Driven Design**: Diseño orientado al dominio

---

## 📞 Contacto y Soporte

Para preguntas sobre la arquitectura o sugerencias de mejora:

- **Arquitecto de Software**: [Contacto]
- **Equipo de Desarrollo**: [Contacto]
- **Documentación Actualizada**: [Repositorio]

---

*Este documento es mantenido activamente y refleja el estado actual de la arquitectura del sistema. Última actualización: Marzo 2025*
