<script lang="ts">
  import { onMount } from 'svelte';
  import { ubicacionService } from '$lib/services/ubicacion.service';
  import { eventoService } from '$lib/services/evento.service';
  import { zonaService } from '$lib/services/zona.service';
  import { api, handleApiError } from '$lib/stores/api';
  import type { Ubicacion, CreateUbicacionDto, UpdateUbicacionDto, Evento, Zona } from '$lib/types/api';
  
  // Importar componentes UI
  import { Button, Card, Input, Select, Badge, Modal, Table, Loading, Pagination, CardSkeleton, TableSkeleton, Alert } from '$lib/components/ui';
  import { Plus, Edit2, Trash2, MapPin, Grid3x3, Users, Filter, Download, Eye } from 'lucide-svelte';
  
  // Estado del componente
  let ubicaciones: Ubicacion[] = [];
  let eventos: Evento[] = [];
  let zonas: Zona[] = [];
  let loading = false;
  let error = '';
  
  // Filtros
  let filtroEvento = 0;
  let filtroZona = 0;
  let filtroEstado = 0;
  
  // Paginación
  let currentPage = 1;
  let totalPages = 1;
  let totalItems = 0;
  const itemsPerPage = 20;
  
  // Modal
  let showCreateModal = false;
  let showEditModal = false;
  let showDeleteModal = false;
  let showMapModal = false;
  let selectedUbicacion: Ubicacion | null = null;
  
  // Formularios
  let formData: CreateUbicacionDto = {
    eventoId: 0,
    zonaId: 0,
    coordenadaX: 0,
    coordenadaY: 0,
    etiqueta: ''
  };
  
  // Configuración de la tabla
  const tableColumns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'etiqueta', label: 'Etiqueta', sortable: true },
    { key: 'zona.nombre', label: 'Zona', sortable: true },
    { key: 'coordenadaX', label: 'X', sortable: true },
    { key: 'coordenadaY', label: 'Y', sortable: true },
    { key: 'estado.descripcion', label: 'Estado', sortable: false },
    { key: 'acciones', label: 'Acciones', sortable: false }
  ];
  
  // Estados posibles
  const estados = [
    { id: 1, descripcion: 'Disponible', color: 'green' },
    { id: 2, descripcion: 'Reservado', color: 'yellow' },
    { id: 3, descripcion: 'Vendido', color: 'red' }
  ];
  
  // Cargar datos iniciales
  onMount(async () => {
    await Promise.all([
      loadEventos(),
      loadUbicaciones()
    ]);
  });
  
  async function loadEventos() {
    try {
      const response = await eventoService.findAll();
      eventos = response.data;
    } catch (err) {
      console.error('Error loading eventos:', err);
    }
  }
  
  async function loadZonas(eventoId: number) {
    try {
      if (eventoId > 0) {
        const response = await zonaService.findByEvento(eventoId);
        zonas = response.data;
      } else {
        zonas = [];
      }
    } catch (err) {
      console.error('Error loading zonas:', err);
    }
  }
  
  async function loadUbicaciones(page: number = 1) {
    try {
      loading = true;
      error = '';
      
      let endpoint = this.endpoint;
      const params = new URLSearchParams();
      
      if (page > 1) params.append('page', page.toString());
      params.append('limit', itemsPerPage.toString());
      
      if (filtroEvento > 0) {
        const response = await ubicacionService.findByEvento(filtroEvento, {
          page,
          limit: itemsPerPage
        });
        ubicaciones = response.data;
        
        if (response.pagination) {
          currentPage = response.pagination.page;
          totalPages = response.pagination.totalPages;
          totalItems = response.pagination.total;
        }
      } else if (filtroZona > 0) {
        const response = await ubicacionService.findByZona(filtroZona, {
          page,
          limit: itemsPerPage
        });
        ubicaciones = response.data;
        
        if (response.pagination) {
          currentPage = response.pagination.page;
          totalPages = response.pagination.totalPages;
          totalItems = response.pagination.total;
        }
      } else {
        const response = await ubicacionService.findAll({
          page,
          limit: itemsPerPage
        });
        ubicaciones = response.data;
        
        if (response.pagination) {
          currentPage = response.pagination.page;
          totalPages = response.pagination.totalPages;
          totalItems = response.pagination.total;
        }
      }
      
      // Aplicar filtro de estado si está seleccionado
      if (filtroEstado > 0) {
        ubicaciones = ubicaciones.filter(u => u.estadoId === filtroEstado);
      }
      
    } catch (err) {
      error = handleApiError(err);
    } finally {
      loading = false;
    }
  }
  
  function handlePageChange(page: number) {
    loadUbicaciones(page);
  }
  
  async function handleFiltroEventoChange() {
    await loadZonas(filtroEvento);
    await loadUbicaciones(1);
  }
  
  async function handleFiltroZonaChange() {
    await loadUbicaciones(1);
  }
  
  async function handleFiltroEstadoChange() {
    await loadUbicaciones(1);
  }
  
  function openCreateModal() {
    formData = { 
      eventoId: filtroEvento || eventos[0]?.id || 0,
      zonaId: filtroZona || zonas[0]?.id || 0,
      coordenadaX: 0, 
      coordenadaY: 0, 
      etiqueta: ''
    };
    showCreateModal = true;
  }
  
  function openEditModal(ubicacion: Ubicacion) {
    selectedUbicacion = ubicacion;
    formData = {
      eventoId: ubicacion.eventoId,
      zonaId: ubicacion.zonaId,
      coordenadaX: ubicacion.coordenadaX,
      coordenadaY: ubicacion.coordenadaY,
      etiqueta: ubicacion.etiqueta || ''
    };
    showEditModal = true;
  }
  
  function openDeleteModal(ubicacion: Ubicacion) {
    selectedUbicacion = ubicacion;
    showDeleteModal = true;
  }
  
  async function openMapModal(eventoId: number) {
    try {
      loading = true;
      const response = await ubicacionService.getMapa(eventoId);
      // Aquí podríamos mostrar un modal con el mapa visual
      console.log('Map data:', response.data);
      showMapModal = true;
    } catch (err) {
      error = handleApiError(err);
    } finally {
      loading = false;
    }
  }
  
  async function handleCreate() {
    try {
      loading = true;
      await ubicacionService.create(formData);
      showCreateModal = false;
      await loadUbicaciones(currentPage);
    } catch (err) {
      error = handleApiError(err);
    } finally {
      loading = false;
    }
  }
  
  async function handleUpdate() {
    if (!selectedUbicacion) return;
    
    try {
      loading = true;
      await ubicacionService.update(selectedUbicacion.id, formData as UpdateUbicacionDto);
      showEditModal = false;
      selectedUbicacion = null;
      await loadUbicaciones(currentPage);
    } catch (err) {
      error = handleApiError(err);
    } finally {
      loading = false;
    }
  }
  
  async function handleDelete() {
    if (!selectedUbicacion) return;
    
    try {
      loading = true;
      await ubicacionService.remove(selectedUbicacion.id);
      showDeleteModal = false;
      selectedUbicacion = null;
      await loadUbicaciones(currentPage);
    } catch (err) {
      error = handleApiError(err);
    } finally {
      loading = false;
    }
  }
  
  async function handleEstadoChange(ubicacion: Ubicacion, nuevoEstadoId: number) {
    try {
      await ubicacionService.updateEstado(ubicacion.id, nuevoEstadoId);
      await loadUbicaciones(currentPage);
    } catch (err) {
      error = handleApiError(err);
    }
  }
  
  function closeModal() {
    showCreateModal = false;
    showEditModal = false;
    showDeleteModal = false;
    showMapModal = false;
    selectedUbicacion = null;
    formData = { 
      eventoId: filtroEvento || eventos[0]?.id || 0,
      zonaId: filtroZona || zonas[0]?.id || 0,
      coordenadaX: 0, 
      coordenadaY: 0, 
      etiqueta: ''
    };
  }
  
  function getEstadoColor(estadoId: number): string {
    const estado = estados.find(e => e.id === estadoId);
    return estado ? estado.color : 'gray';
  }
  
  function limpiarFiltros() {
    filtroEvento = 0;
    filtroZona = 0;
    filtroEstado = 0;
    zonas = [];
    loadUbicaciones(1);
  }
</script>

<svelte:head>
  <title>Ubicaciones - Sistema de Reservas</title>
</svelte:head>

<div class="min-h-screen bg-gray-50">
  <!-- Header -->
  <header class="bg-white shadow-sm border-b border-gray-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <div class="flex items-center">
          <Grid3x3 class="h-8 w-8 text-primary-600" />
          <h1 class="ml-3 text-2xl font-bold text-gray-900">Ubicaciones</h1>
        </div>
        
        <div class="flex items-center space-x-3">
          <Button variant="outline" on:click={limpiarFiltros}>
            <Filter class="h-4 w-4 mr-2" />
            Limpiar Filtros
          </Button>
          
          <Button on:click={openCreateModal}>
            <Plus class="h-4 w-4" />
            Nueva Ubicación
          </Button>
        </div>
      </div>
    </div>
  </header>

  <!-- Main Content -->
  <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Error Message -->
    {#if error}
      <div class="mb-6">
        <Alert variant="error" dismissible on:dismiss={() => error = ''}>
          <p class="font-medium">Error</p>
          <p class="text-sm">{error}</p>
        </Alert>
      </div>
    {/if}
    
    <!-- Filters -->
    <Card class="mb-8">
      <div class="p-6">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Filtros</h3>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Select
            bind:value={filtroEvento}
            label="Evento"
            placeholder="Todos los eventos"
            options={[
              { value: 0, label: 'Todos los eventos' },
              ...eventos.map(e => ({ value: e.id, label: e.nombre }))
            ]}
            on:change={handleFiltroEventoChange}
          />
          
          <Select
            bind:value={filtroZona}
            label="Zona"
            placeholder="Todas las zonas"
            disabled={zonas.length === 0}
            options={[
              { value: 0, label: 'Todas las zonas' },
              ...zonas.map(z => ({ value: z.id, label: `Zona ${z.id}` }))
            ]}
            on:change={handleFiltroZonaChange}
          />
          
          <Select
            bind:value={filtroEstado}
            label="Estado"
            placeholder="Todos los estados"
            options={[
              { value: 0, label: 'Todos los estados' },
              ...estados.map(e => ({ value: e.id, label: e.nombre }))
            ]}
          />
          
          <div class="flex items-end space-x-2">
            <Button variant="outline" on:click={limpiarFiltros}>
              <Filter class="h-4 w-4" />
              Limpiar
            </Button>
          </div>
        </div>
      </div>
    </Card>
    
    <!-- Stats Cards -->
    {#if loading}
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <CardSkeleton lines={2} />
        <CardSkeleton lines={2} />
        <CardSkeleton lines={2} />
        <CardSkeleton lines={2} />
      </div>
    {:else}
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <div class="flex items-center">
            <div class="p-3 bg-primary-100 rounded-lg">
              <MapPin class="h-6 w-6 text-primary-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Total Ubicaciones</p>
              <p class="text-2xl font-bold text-gray-900">{totalItems}</p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div class="flex items-center">
            <div class="p-3 bg-green-100 rounded-lg">
              <Eye class="h-6 w-6 text-green-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Disponibles</p>
              <p class="text-2xl font-bold text-gray-900">
                {ubicaciones.filter(u => u.disponible).length}
              </p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div class="flex items-center">
            <div class="p-3 bg-red-100 rounded-lg">
              <Users class="h-6 w-6 text-red-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Ocupadas</p>
              <p class="text-2xl font-bold text-gray-900">
                {ubicaciones.filter(u => !u.disponible).length}
              </p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div class="flex items-center">
            <div class="p-3 bg-blue-100 rounded-lg">
              <Grid3x3 class="h-6 w-6 text-blue-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Zonas</p>
              <p class="text-2xl font-bold text-gray-900">{zonas.length}</p>
            </div>
          </div>
        </Card>
      </div>
    {/if}
    
    <!-- Table -->
    <Card padding="none">
      {#if loading && ubicaciones.length === 0}
        <TableSkeleton rows={itemsPerPage} columns={7} />
      {:else}
        <Table 
          {data}
          columns={tableColumns}
          {loading}
          emptyMessage="No hay ubicaciones registradas"
        >
          {#snippet body()}
            {#each ubicaciones as ubicacion}
              <tr class="hover:bg-gray-50 transition-colors duration-150">
                <td class="px-4 py-3 text-sm text-gray-900">{ubicacion.id}</td>
                <td class="px-4 py-3 text-sm font-medium text-gray-900">
                  {ubicacion.etiqueta || `Asiento ${ubicacion.id}`}
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  <Badge variant="secondary" size="sm">
                    {ubicacion.zona?.nombre || 'N/A'}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  <Badge 
                    variant={ubicacion.disponible ? 'success' : 'error'}
                    size="sm"
                  >
                    {ubicacion.disponible ? 'Disponible' : 'Ocupada'}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  <code class="text-xs bg-gray-100 px-2 py-1 rounded">
                    ({ubicacion.coordenadaX}, {ubicacion.coordenadaY})
                  </code>
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  <div class="flex items-center">
                    <div 
                      class="w-3 h-3 rounded-full mr-2"
                      style="background-color: {getEstadoColor(ubicacion.estadoId)}"
                    ></div>
                    {ubicacion.estado?.nombre || 'N/A'}
                  </div>
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  <div class="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      on:click={() => openEditModal(ubicacion)}
                      aria-label="Editar ubicación"
                      class="hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    >
                      <Edit2 class="h-4 w-4" />
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      on:click={() => openDeleteModal(ubicacion)}
                      aria-label="Eliminar ubicación"
                      class="hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                      <Trash2 class="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            {/each}
          {/snippet}
        </Table>
      {/if}
    </Card>
    
    <!-- Pagination -->
    {#if totalPages > 1}
      <div class="mt-6 flex justify-center">
        <Pagination
          bind:currentPage
          {totalPages}
          {totalItems}
          itemsPerPage={itemsPerPage}
          on:pageChange={handlePageChange}
        />
      </div>
    {/if}
  </main>
</div>

<!-- Modals remain the same -->

<!-- Create Modal -->
<Modal bind:open={showCreateModal} title="Nueva Ubicación" on:close={closeModal}>
  <div slot="body">
    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Evento</label>
        <select 
          bind:value={formData.eventoId}
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        >
          {#each eventos as evento}
            <option value={evento.id}>{evento.nombre}</option>
          {/each}
        </select>
      </div>
      
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Zona</label>
        <select 
          bind:value={formData.zonaId}
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        >
          {#each zonas as zona}
            <option value={zona.id}>Zona {zona.id}</option>
          {/each}
        </select>
      </div>
      
      <div class="grid grid-cols-2 gap-4">
        <Input
          type="number"
          bind:value={formData.coordenadaX}
          label="Coordenada X"
          placeholder="0"
          required
        />
        
        <Input
          type="number"
          bind:value={formData.coordenadaY}
          label="Coordenada Y"
          placeholder="0"
          required
        />
      </div>
      
      <Input
        bind:value={formData.etiqueta}
        label="Etiqueta (opcional)"
        placeholder="A1-01"
      />
    </div>
  </div>
  
  <div slot="footer">
    <Button variant="outline" on:click={closeModal}>Cancelar</Button>
    <Button on:click={handleCreate} disabled={loading}>
      {#if loading}
        <Loading size="sm" text="Creando..." />
      {:else}
        Crear Ubicación
      {/if}
    </Button>
  </div>
</Modal>

<!-- Edit Modal -->
<Modal bind:open={showEditModal} title="Editar Ubicación" on:close={closeModal}>
  <div slot="body">
    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Evento</label>
        <select 
          bind:value={formData.eventoId}
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        >
          {#each eventos as evento}
            <option value={evento.id}>{evento.nombre}</option>
          {/each}
        </select>
      </div>
      
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Zona</label>
        <select 
          bind:value={formData.zonaId}
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        >
          {#each zonas as zona}
            <option value={zona.id}>Zona {zona.id}</option>
          {/each}
        </select>
      </div>
      
      <div class="grid grid-cols-2 gap-4">
        <Input
          type="number"
          bind:value={formData.coordenadaX}
          label="Coordenada X"
          placeholder="0"
          required
        />
        
        <Input
          type="number"
          bind:value={formData.coordenadaY}
          label="Coordenada Y"
          placeholder="0"
          required
        />
      </div>
      
      <Input
        bind:value={formData.etiqueta}
        label="Etiqueta (opcional)"
        placeholder="A1-01"
      />
    </div>
  </div>
  
  <div slot="footer">
    <Button variant="outline" on:click={closeModal}>Cancelar</Button>
    <Button on:click={handleUpdate} disabled={loading}>
      {#if loading}
        <Loading size="sm" text="Actualizando..." />
      {:else}
        Actualizar Ubicación
      {/if}
    </Button>
  </div>
</Modal>

<!-- Delete Modal -->
<Modal bind:open={showDeleteModal} title="Eliminar Ubicación" on:close={closeModal}>
  <div slot="body">
    <div class="text-center">
      <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
        <Trash2 class="h-6 w-6 text-red-600" />
      </div>
      
      <h3 class="text-lg font-medium text-gray-900 mb-2">
        ¿Eliminar Ubicación {selectedUbicacion?.id}?
      </h3>
      
      <p class="text-sm text-gray-500">
        Esta acción no se puede deshacer. La ubicación será eliminada permanentemente del sistema.
      </p>
    </div>
  </div>
  
  <div slot="footer">
    <Button variant="outline" on:click={closeModal}>Cancelar</Button>
    <Button 
      variant="danger" 
      on:click={handleDelete} 
      disabled={loading}
    >
      {#if loading}
        <Loading size="sm" text="Eliminando..." />
      {:else}
        Eliminar Ubicación
      {/if}
    </Button>
  </div>
</Modal>

<!-- Map Modal -->
<Modal bind:open={showMapModal} title="Mapa de Ubicaciones" size="xl" on:close={closeModal}>
  <div slot="body">
    <div class="text-center py-8">
      <Grid3x3 class="h-12 w-12 text-gray-400 mx-auto mb-4" />
      <p class="text-gray-600">Vista del mapa de ubicaciones</p>
      <p class="text-sm text-gray-500 mt-2">Funcionalidad de mapa visual en desarrollo</p>
    </div>
  </div>
  
  <div slot="footer">
    <Button variant="outline" on:click={closeModal}>Cerrar</Button>
  </div>
</Modal>
