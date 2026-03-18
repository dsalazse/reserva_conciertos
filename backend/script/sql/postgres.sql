CREATE SCHEMA IF NOT EXISTS reserva;

-- 1. EMPRESA (Organizadores)
CREATE TABLE reserva.empresa (
                                 id SERIAL PRIMARY KEY,
                                 nombre VARCHAR(100) NOT NULL,
                                 nit VARCHAR(20)
);
COMMENT ON TABLE reserva.empresa IS 'Registro de empresas que realizan los eventos';
COMMENT ON COLUMN reserva.empresa.id IS 'Identificador único de la empresa.';
COMMENT ON COLUMN reserva.empresa.nombre IS 'Nombre de la empresa.';
COMMENT ON COLUMN reserva.empresa.nit IS 'Numero de identificacion tributaria.';

-- 2. TIPOS DE OBJETO (Silla, Mesa, etc.)
CREATE TABLE reserva.tipo_ubicacion (
                                        id SERIAL PRIMARY KEY,
                                        descripcion VARCHAR(50) NOT NULL,
                                        nivel_superior INT REFERENCES reserva.tipo_ubicacion(id),
                                        icono_svg VARCHAR(50),
                                        radio_defecto SMALLINT DEFAULT 5
);
COMMENT ON TABLE reserva.tipo_ubicacion IS 'Diferentes alternativas para la GUI que definen la ubicacion';
COMMENT ON COLUMN reserva.tipo_ubicacion.id IS 'Identificador numérico del tipo.';
COMMENT ON COLUMN reserva.tipo_ubicacion.descripcion IS 'Nombre descriptivo del tipo (Ej: Silla, Mesa, De pie).';
COMMENT ON COLUMN reserva.tipo_ubicacion.nivel_superior IS 'Auto-referencia para crear jerarquías. Null si es raíz.';
COMMENT ON COLUMN reserva.tipo_ubicacion.icono_svg IS 'Ubicacion del archivo grafico de cada icono.';
COMMENT ON COLUMN reserva.tipo_ubicacion.radio_defecto IS 'Tamano del icono.';

INSERT INTO reserva.tipo_ubicacion (descripcion, icono_svg, nivel_superior, radio_defecto) VALUES
                                                                                               ('Norte', 'circle', null, 6),
                                                                                               ('Sur', 'circle', null, 6),
                                                                                               ('Oriental', 'circle', null, 6),
                                                                                               ('Occidental', 'circle', null, 6),
                                                                                               ('Gramilla', 'circle', null, 6),
                                                                                               ('Palco', 'rect', null, 25),
                                                                                               ('Silla', 'circle', (select id from reserva.tipo_ubicacion where descripcion = 'Gramilla'), 6),
                                                                                               ('Mesa', 'rect', (select id from reserva.tipo_ubicacion where descripcion = 'Gramilla'), 15),
                                                                                               ('De pie', 'rect', (select id from reserva.tipo_ubicacion where descripcion = 'Gramilla'), 20),
                                                                                               ('Discapacitados', 'wheelchair', (select id from reserva.tipo_ubicacion where descripcion = 'Gramilla'), 8);

-- 3. ESTADOS (Ciclo de vida)
CREATE TABLE reserva.estado (
                                id SERIAL PRIMARY KEY,
                                descripcion VARCHAR(50) NOT NULL,
                                es_reservable BOOLEAN DEFAULT TRUE,
                                color_hex CHAR(7)
);
COMMENT ON TABLE reserva.estado IS 'Bandera para saber si permite o no selección';
COMMENT ON COLUMN reserva.estado.id is 'Identificador exclusivo del registro';
COMMENT ON COLUMN reserva.estado.descripcion IS 'Define el tipo de estado en ciclo de vida de seleccion';
COMMENT ON COLUMN reserva.estado.es_reservable is 'Si es FALSE, el usuario no puede seleccionar';
COMMENT ON COLUMN reserva.estado.color_hex is 'El backend envia color al frontend.';

INSERT INTO reserva.estado (descripcion, es_reservable, color_hex) VALUES
                                                                       ('Disponible', TRUE, '#28a745'),
                                                                       ('Proceso Compra', FALSE, '#ffc107'),
                                                                       ('Vendido', FALSE, '#dc3545'),
                                                                       ('Bloqueo Admin', FALSE, '#6c757d');


-- 4. EVENTOS
CREATE TABLE reserva.eventos (
                                 id SERIAL PRIMARY KEY,
                                 empresa_id INT REFERENCES reserva.empresa(id),
                                 nombre VARCHAR(150) NOT NULL,
                                 fecha_evento TIMESTAMP NOT NULL,
                                 mapa_svg_path TEXT,
                                 config_json JSONB,
                                 creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                                 disponible BOOLEAN DEFAULT TRUE
);
COMMENT ON TABLE reserva.eventos IS 'Registro de los eventos disponibles, fechas y vinculación con el mapa gráfico.';
COMMENT ON COLUMN reserva.eventos.id IS 'Identificador único secuencial del evento.';
COMMENT ON COLUMN reserva.eventos.empresa_id IS 'Empresa organizadora del evento.';
COMMENT ON COLUMN reserva.eventos.nombre IS 'Nombre descriptivo o título del evento.';
COMMENT ON COLUMN reserva.eventos.fecha_evento IS 'Fecha y hora programada para la realización del evento.';
COMMENT ON COLUMN reserva.eventos.mapa_svg_path IS 'Ruta de almacenamiento o URL del archivo SVG que sirve de plano para este evento.';
COMMENT ON COLUMN reserva.eventos.config_json IS 'Configuraciones extra (zoom max, background custom)';
COMMENT ON COLUMN reserva.eventos.creado_en IS 'Fecha de auditoría de creación del registro.';
COMMENT ON COLUMN reserva.eventos.disponible IS 'Indica si el evento está activo y visible para el público.';


-- 5. ZONAS DE PRECIOS (Antes Localidad)
-- Aquí definimos el precio base y el color de la zona (VIP = Dorado, General = Azul)
CREATE TABLE reserva.zona (
                              id SERIAL PRIMARY KEY,
                              evento_id INT REFERENCES reserva.eventos(id) ON DELETE CASCADE,
                              tipo_ubicacion_id INT REFERENCES reserva.tipo_ubicacion(id),
                              precio_base DECIMAL(10, 2) NOT NULL,
                              color_hex CHAR(7) DEFAULT '#CCCCCC',
                              capacidad INT DEFAULT 0,
                              superior_id INT REFERENCES reserva.zona(id)
);
CREATE INDEX idx_zona_evento ON reserva.zona(evento_id);
COMMENT ON TABLE reserva.zona IS 'Registro de los precios en cada localidad';
COMMENT ON COLUMN reserva.zona.id IS 'Identificador único secuencial de la zona de precio.';
COMMENT ON COLUMN reserva.zona.evento_id IS 'Referencia al evento en particular.';
COMMENT ON COLUMN reserva.zona.tipo_ubicacion_id IS 'Referencia al lugar donde se va asignar el precio.';
COMMENT ON COLUMN reserva.zona.precio_base IS 'Precio de esta localidad en este evento.';
COMMENT ON COLUMN reserva.zona.color_hex IS 'Color visual de la zona en el mapa.';
COMMENT ON COLUMN reserva.zona.capacidad IS 'Cantidad maxima que tiene la zona.';
COMMENT ON COLUMN reserva.zona.superior_id IS 'Estructura jerarquica auto referenciada.';

-- 6 CLIENTE
-- Se debe tener la posiblidad de insertar / actualizar clientes en tiempo real
CREATE TABLE reserva.cliente (
                                 id SERIAL PRIMARY KEY,
                                 numero_identificacion VARCHAR(30),
                                 nombre VARCHAR(150),
                                 email VARCHAR(150),
                                 celular VARCHAR(30)
);
COMMENT ON TABLE reserva.cliente IS 'Registro de clientes en simultaneo';
COMMENT ON COLUMN reserva.cliente.id IS 'Identificador único secuencial del cliente.';
COMMENT ON COLUMN reserva.cliente.numero_identificacion IS 'Numero identificador cliente.';
COMMENT ON COLUMN reserva.cliente.nombre IS 'Nombre y apellido del cliente.';
COMMENT ON COLUMN reserva.cliente.email IS 'Correo electronico del cliente.';
COMMENT ON COLUMN reserva.cliente.celular IS 'Celular del cliente.';


-- 7. TRANSACCIONES (Nueva Tabla Vital)
-- Separa los datos del cliente de las sillas. Ahorra mucho espacio.
CREATE TABLE reserva.transaccion (
                                     id BIGSERIAL PRIMARY KEY,
                                     evento_id INT REFERENCES reserva.eventos(id),
                                     cliente_id INT REFERENCES reserva.cliente(id),
                                     fecha_compra TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                                     total DECIMAL(12, 2),
                                     estado_pago VARCHAR(20) DEFAULT 'PENDIENTE' -- PENDIENTE, PAGADO, RECHAZADO
);
COMMENT ON TABLE reserva.transaccion IS 'Registro de los precios en cada localidad';
COMMENT ON COLUMN reserva.transaccion.id IS 'Identificador único secuencial de la transaccion.';
COMMENT ON COLUMN reserva.transaccion.evento_id IS 'Identificador referencia al evento.';
COMMENT ON COLUMN reserva.transaccion.cliente_id IS 'Referencia a la tabla de clientes';
COMMENT ON COLUMN reserva.transaccion.fecha_compra IS 'Fecha en que se realiza la compra';
COMMENT ON COLUMN reserva.transaccion.total IS 'Valor pagado';
COMMENT ON COLUMN reserva.transaccion.estado_pago IS 'Estado pendiente, pagado , rechazado';


-- 8. UBICACIÓN (La tabla masiva - Optimizada)
CREATE TABLE reserva.ubicacion (
                                   id BIGSERIAL PRIMARY KEY, -- BigSerial por si tienes millones de sillas históricas
                                   evento_id INT NOT NULL REFERENCES reserva.eventos(id) ON DELETE CASCADE,
                                   zona_id INT NOT NULL REFERENCES reserva.zona(id),

                                   coordenada_x REAL NOT NULL,
                                   coordenada_y REAL NOT NULL,

    -- Referencias con tipos pequeños (SmallInt ahorra espacio vs Int normal)
                                   tipo_id INT REFERENCES reserva.tipo_ubicacion(id),
                                   estado_id INT REFERENCES reserva.estado(id) DEFAULT 1,


                                   transaccion_id BIGINT REFERENCES reserva.transaccion(id) ON DELETE SET NULL,

    -- Metadatos opcionales (Solo si difieren de la zona)
                                   etiqueta VARCHAR(10) -- "A-1", "F5" (Corto, para dibujar en el canvas)
);
COMMENT ON TABLE reserva.ubicacion IS 'Registro de las ubicaciones';
COMMENT ON COLUMN reserva.ubicacion.id IS 'Identificador único de la ubicacion.';
COMMENT ON COLUMN reserva.ubicacion.evento_id IS 'Referencia a eventos.';
COMMENT ON COLUMN reserva.ubicacion.zona_id IS 'Referencia a zonas precios.';
COMMENT ON COLUMN reserva.ubicacion.coordenada_x IS 'Posicion x en la grafica.';
COMMENT ON COLUMN reserva.ubicacion.coordenada_y IS 'Posicion y en la grafica.';
COMMENT ON COLUMN reserva.ubicacion.tipo_id IS 'Referencia a Tipo de ubicacion.';
COMMENT ON COLUMN reserva.ubicacion.estado_id IS 'Referencia a estado.';
COMMENT ON COLUMN reserva.ubicacion.transaccion_id IS 'Referencia a la transaccion de compra.';
COMMENT ON COLUMN reserva.ubicacion.etiqueta IS 'Metadatos opcionales.';


-- ÍNDICES ESTRATÉGICOS (Para el Phenom II)
-- 1. Índice compuesto para cargar el mapa rápido: "Dame todas las sillas del evento X"
CREATE INDEX idx_ubicacion_evento_carga ON reserva.ubicacion (evento_id, zona_id, estado_id);

-- 2. Índice espacial para "Viewport Virtualization" (Opcional pero recomendado)
-- Permite buscar: "Dame sillas donde X esté entre 0 y 500"
CREATE INDEX idx_ubicacion_coords ON reserva.ubicacion (evento_id, coordenada_x, coordenada_y);