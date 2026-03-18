<script lang="ts">
  import { onMount } from 'svelte';
  import { seatsStore } from '$lib/stores/seats';
  import { fade } from 'svelte/transition';

  export let width = 800;
  export let height = 600;

  let canvas: HTMLCanvasElement;
  let ctx: CanvasRenderingContext2D;

  // Estado de la Cámara (Viewport)
  let camera = { x: 0, y: 0, zoom: 1 };
  let isDragging = false;
  let lastPos = { x: 0, y: 0 };
  let hoveredSeat: any = null;

  // Reactividad: Cuando cambian los datos, redibujamos
  $: if ($seatsStore && ctx) requestAnimationFrame(draw);

  onMount(() => {
    ctx = canvas.getContext('2d', { alpha: false })!; // Alpha false acelera render
    draw();

    // Conectar WebSocket aquí si es necesario
    // socket.on('seat_update', (data) => seatsStore.updateStatus(data.id, data.status));
  });

  function draw() {
    if (!ctx) return;

    // 1. Limpiar Canvas (Virtualización: solo limpiar área visible si es muy grande)
    ctx.fillStyle = '#1a1a1a'; // Fondo estadio
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    // 2. Aplicar transformación de cámara
    ctx.translate(camera.x, camera.y);
    ctx.scale(camera.zoom, camera.zoom);

    // 3. LOD (Level of Detail) Logic
    const detailLevel = camera.zoom < 0.5 ? 'low' : camera.zoom < 1.5 ? 'medium' : 'high';

    // 4. Render Loop (Optimizada)
    // Solo iteramos sillas que están dentro del viewport (Culling)
    for (const [id, seat] of $seatsStore) {
      if (!isInViewport(seat)) continue;

      ctx.beginPath();

      // Color dinámico según estado y precio
      ctx.fillStyle = getSeatColor(seat);

      if (detailLevel === 'low') {
        // Zoom lejos: Dibujar cuadrados simples (más rápido que círculos)
        ctx.fillRect(seat.x - seat.r, seat.y - seat.r, seat.r * 2, seat.r * 2);
      } else {
        // Zoom cerca: Dibujar círculos bonitos
        ctx.arc(seat.x, seat.y, seat.r, 0, Math.PI * 2);
        ctx.fill();

        // High Detail: Texto
        if (detailLevel === 'high') {
          ctx.fillStyle = '#fff';
          ctx.font = `${seat.r}px Arial`;
          ctx.textAlign = 'center';
          ctx.fillText(seat.label, seat.x, seat.y + seat.r/3);
        }
      }

      // Outline de selección
      if (seat.status === 'seleccionado') {
        ctx.strokeStyle = '#ffff00';
        ctx.lineWidth = 2 / camera.zoom;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // --- Lógica Matemática (Ultra Performance) ---

  function isInViewport(seat: any) {
    // Calculamos si la silla está visible en la pantalla actual
    // Transformar coordenadas de mundo a pantalla
    const screenX = seat.x * camera.zoom + camera.x;
    const screenY = seat.y * camera.zoom + camera.y;
    const margin = 50;
    return screenX > -margin && screenX < width + margin &&
           screenY > -margin && screenY < height + margin;
  }

  function getSeatAt(screenX: number, screenY: number) {
    // Transformada inversa: Pantalla -> Mundo
    const worldX = (screenX - camera.x) / camera.zoom;
    const worldY = (screenY - camera.y) / camera.zoom;

    // Búsqueda espacial (Idealmente usar QuadTree para 10k+, aquí array simple para demo)
    for (const [id, seat] of $seatsStore) {
      const dx = worldX - seat.x;
      const dy = worldY - seat.y;
      if (dx*dx + dy*dy < seat.r * seat.r) {
        return seat;
      }
    }
    return null;
  }

  // --- Event Handlers (Touch & Mouse) ---

  function handleMouseDown(e: MouseEvent | TouchEvent) {
    isDragging = true;
    const { clientX, clientY } = getEventPos(e);
    lastPos = { x: clientX, y: clientY };

    // Detección de clic en silla
    const rect = canvas.getBoundingClientRect();
    const clickedSeat = getSeatAt(clientX - rect.left, clientY - rect.top);

    if (clickedSeat) {
      isDragging = false; // Si clicamos silla, no arrastramos mapa
      toggleSeat(clickedSeat);
    }
  }

  function handleMouseMove(e: MouseEvent | TouchEvent) {
    const { clientX, clientY } = getEventPos(e);
    const rect = canvas.getBoundingClientRect();

    if (isDragging) {
      const dx = clientX - lastPos.x;
      const dy = clientY - lastPos.y;
      camera.x += dx;
      camera.y += dy;
      lastPos = { x: clientX, y: clientY };
      requestAnimationFrame(draw);
    } else {
      // Hover effect (optimizado: no redibujar todo si no cambia el hover)
      const prevHover = hoveredSeat;
      hoveredSeat = getSeatAt(clientX - rect.left, clientY - rect.top);
      if (prevHover?.id !== hoveredSeat?.id) {
        canvas.style.cursor = hoveredSeat ? 'pointer' : 'default';
        // Aquí podríamos disparar un tooltip HTML overlay
      }
    }
  }

  function handleWheel(e: WheelEvent) {
    e.preventDefault();
    const scaleAmount = -e.deltaY * 0.001;
    const newZoom = Math.max(0.1, Math.min(camera.zoom * (1 + scaleAmount), 5));

    // Zoom hacia el puntero del mouse (Math magic)
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const worldX = (mouseX - camera.x) / camera.zoom;
    const worldY = (mouseY - camera.y) / camera.zoom;

    camera.x = mouseX - worldX * newZoom;
    camera.y = mouseY - worldY * newZoom;
    camera.zoom = newZoom;

    requestAnimationFrame(draw);
  }

  function toggleSeat(seat: any) {
    if (seat.status === 'ocupado') return;
    const newStatus = seat.status === 'seleccionado' ? 'libre' : 'seleccionado';
    seatsStore.updateStatus(seat.id, newStatus);
    // Emitir socket event al backend NestJS para bloquear temporalmente
  }

  function getEventPos(e: MouseEvent | TouchEvent) {
    if ((e as TouchEvent).touches && (e as TouchEvent).touches.length > 0) {
      return { clientX: (e as TouchEvent).touches[0].clientX, clientY: (e as TouchEvent).touches[0].clientY };
    }
    return { clientX: (e as MouseEvent).clientX, clientY: (e as MouseEvent).clientY };
  }

  function getSeatColor(seat: any) {
     if (seat.status === 'ocupado') return '#555';
     if (seat.status === 'seleccionado') return '#00ff00';
     if (seat.tier === 'vip') return '#ff00ff';
     return '#3399ff'; // libre
  }

</script>

<div class="relative w-full h-screen overflow-hidden bg-gray-900">
  <canvas
    bind:this={canvas}
    {width}
    {height}
    on:mousedown={handleMouseDown}
    on:mousemove={handleMouseMove}
    on:mouseup={() => isDragging = false}
    on:wheel={handleWheel}
    on:touchstart={handleMouseDown}
    on:touchmove={handleMouseMove}
    on:touchend={() => isDragging = false}
    class="block touch-none"
  ></canvas>

  {#if hoveredSeat}
    <div
      class="absolute bg-black/80 text-white p-2 rounded pointer-events-none border border-white/20 backdrop-blur-md"
      style="top: 20px; left: 20px;"
      transition:fade={{duration: 100}}
    >
      <p class="font-bold">Fila {hoveredSeat.label}</p>
      <p class="text-green-400">${hoveredSeat.price}</p>
    </div>
  {/if}

  <div class="absolute bottom-10 right-4 flex flex-col gap-2">
    <button class="bg-gray-800 text-white p-2 rounded shadow">+</button>
    <button class="bg-gray-800 text-white p-2 rounded shadow">-</button>
  </div>
</div>