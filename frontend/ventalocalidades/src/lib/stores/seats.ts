import { writable, derived, get } from 'svelte/store';

// --- INTERFACES (Lo que viene de la BD) ---

export interface SeatTypeConfig {
  id: number;
  nombre: string;      // Ej: "VIP", "General"
  precio: number;      // Ej: 150.00
  color: string;       // Ej: "#FF0000" (Guardado en DB)
  radio?: number;      // Opcional: Tamaño en el mapa
}

export interface SeatStatusConfig {
  id: number;
  descripcion: string; // Ej: "Disponible", "Reservado"
  esBloqueante: boolean; // Si es true, no se puede seleccionar
}

export interface Seat {
  id: number;
  x: number;
  y: number;
  r: number;
  statusId: number;    // Guardamos el ID para referencia rápida
  typeId: number;      // Guardamos el ID para referencia rápida
  // Propiedades calculadas (hidratadas):
  status: string;      // "Disponible"
  price: number;
  color: string;
  label: string;
}

// Estructura de la respuesta del API (NestJS)
export interface MapDataResponse {
  seats: [number, number, number, number, number][]; // [id, x, y, statusId, typeId]
  types: SeatTypeConfig[];
  statuses: SeatStatusConfig[];
}

// --- STORES ---

// 1. Stores para Metadatos (Configuración global del evento)
export const seatTypes = writable<Map<number, SeatTypeConfig>>(new Map());
export const seatStatuses = writable<Map<number, SeatStatusConfig>>(new Map());

// 2. Store Principal de Sillas
function createSeatStore() {
  const { subscribe, set, update } = writable<Map<number, Seat>>(new Map());

  return {
    subscribe,

    // INICIALIZACIÓN INTELIGENTE
    init: (data: MapDataResponse) => {
      // A. Hidratar Metadatos (Tipos y Estados)
      const typesMap = new Map<number, SeatTypeConfig>();
      data.types.forEach(t => typesMap.set(t.id, {
        ...t,
        radio: t.radio || (t.precio > 100 ? 12 : 8) // Lógica visual fallback
      }));
      seatTypes.set(typesMap);

      const statusMap = new Map<number, SeatStatusConfig>();
      data.statuses.forEach(s => statusMap.set(s.id, s));
      seatStatuses.set(statusMap);

      // B. Hidratar Sillas Masivas
      const map = new Map<number, Seat>();

      data.seats.forEach(s => {
        const [id, x, y, statusId, typeId] = s;

        // Buscamos la config en los mapas que acabamos de crear
        const typeConfig = typesMap.get(typeId) || { precio: 0, color: '#ccc', nombre: '?', radio: 5 };
        const statusConfig = statusMap.get(statusId) || { descripcion: 'Desc', esBloqueante: true };

        map.set(id, {
          id, x, y,
          statusId,
          typeId,
          // Datos visuales derivados de la DB
          r: typeConfig.radio!,
          price: typeConfig.precio,
          color: typeConfig.color,
          status: statusConfig.descripcion,
          label: `${id}` // O lógica personalizada
        });
      });

      set(map);
      console.log(`🚀 Mapa cargado: ${map.size} sillas, ${typesMap.size} tipos de precio.`);
    },

    // Actualización en tiempo real (Socket)
    updateStatus: (id: number, newStatusId: number) => {
      update(map => {
        const seat = map.get(id);
        const allStatuses = get(seatStatuses); // Acceso síncrono al store de estados
        const config = allStatuses.get(newStatusId);

        if (seat && config) {
          map.set(id, {
            ...seat,
            statusId: newStatusId,
            status: config.descripcion
          });
        }
        return new Map(map);
      });
    },

    // Selección múltiple (ejemplo básico)
    toggleSelection: (id: number) => {
        update(map => {
            const seat = map.get(id);
            if(seat && seat.status !== 'ocupado' && seat.status !== 'bloqueado') {
                const newStatus = seat.status === 'seleccionado' ? 'libre' : 'seleccionado';
                map.set(id, { ...seat, status: newStatus });
            }
            return new Map(map);
        })
    }
  };
}

export const seatsStore = createSeatStore();

// Selector derivado para saber cuántas y cuáles están seleccionadas (útil para el Mini Cart)
export const selectedSeats = derived(seatsStore, ($seats) =>
  Array.from($seats.values()).filter(s => s.status === 'seleccionado')
);

// Selector derivado para calcular el total a pagar en tiempo real
export const cartTotal = derived(selectedSeats, ($selected) =>
  $selected.reduce((total, seat) => total + seat.price, 0)
);