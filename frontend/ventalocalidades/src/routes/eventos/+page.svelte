<script lang="ts">
  import { onMount } from 'svelte';
  import { eventoService } from '$lib/services/evento.service';
  import { empresaService } from '$lib/services/empresa.service';
  import { api, handleApiError } from '$lib/stores/api';
  import type { Evento, CreateEventoDto, UpdateEventoDto, Empresa } from '$lib/types/api';
  
  // Importar componentes UI
  import { Button, Card, Input, Select, Badge, Modal, Table, Loading, Pagination, CardSkeleton, TableSkeleton, Alert } from '$lib/components/ui';
  import { Plus, Edit2, Trash2, Calendar, Building2, MapPin, Users, Eye, Power } from 'lucide-svelte';
  
  // Estado del componente
  let eventos: Evento[] = [];
  let empresas: Empresa[] = [];
  let loading = false;
  let error = '';
  
  // Paginación
  let currentPage = 1;
  let totalPages = 1;
  let totalItems = 0;
  const itemsPerPage = 10;
  
  // Modal
  let showCreateModal = false;
  let showEditModal = false;
  let showDeleteModal = false;
  let selectedEvento: Evento | null = null;
  
  // Formularios
  let formData: CreateEventoDto = {
    empresaId: 0,
    nombre: '',
    fechaEvento: '',
    mapaSvgPath: ''
  };
  
  // Configuración de la tabla
  const tableColumns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'nombre', label: 'Nombre', sortable: true },
    { key: 'empresa.nombre', label: 'Empresa', sortable: true },
    { key: 'fechaEvento', label: 'Fecha', sortable: true },
    { key: 'disponible', label: 'Estado', sortable: false },
    { key: '_count.ubicaciones', label: 'Asientos', sortable: true },
    { key: 'acciones', label: 'Acciones', sortable: false }
  ];
  
  // Cargar datos iniciales
  onMount(async () => {
    await Promise.all([
      loadEventos(),
      loadEmpresas()
    ]);
  });
  
  async function loadEventos(page: number = 1) {
    try {
      loading = true;
      error = '';
      
      const response = await eventoService.findAll({
        page,
        limit: itemsPerPage
      });
      
      eventos = response.data;
      
      if (response.pagination) {
        currentPage = response.pagination.page;
        totalPages = response.pagination.totalPages;
        totalItems = response.pagination.total;
      }
    } catch (err) {
      error = handleApiError(err);
    } finally {
      loading = false;
    }
  }
  
  async function loadEmpresas() {
    try {
      const response = await empresaService.findAll();
      empresas = response.data;
    } catch (err) {
      console.error('Error loading empresas:', err);
    }
  }
  
  function handlePageChange(page: number) {
    loadEventos(page);
  }
  
  function openCreateModal() {
    formData = { 
      empresaId: empresas[0]?.id || 0, 
      nombre: '', 
      fechaEvento: '', 
      mapaSvgPath: '' 
    };
    showCreateModal = true;
  }
  
  function openEditModal(evento: Evento) {
    selectedEvento = evento;
    formData = {
      empresaId: evento.empresaId,
      nombre: evento.nombre,
      fechaEvento: new Date(evento.fechaEvento).toISOString().split('T')[0],
      mapaSvgPath: evento.mapaSvgPath || ''
    };
    showEditModal = true;
  }
  
  function openDeleteModal(evento: Evento) {
    selectedEvento = evento;
    showDeleteModal = true;
  }
  
  async function handleCreate() {
    try {
      loading = true;
      await eventoService.create(formData);
      showCreateModal = false;
      await loadEventos(currentPage);
    } catch (err) {
      error = handleApiError(err);
    } finally {
      loading = false;
    }
  }
  
  async function handleUpdate() {
    if (!selectedEvento) return;
    
    try {
      loading = true;
      await eventoService.update(selectedEvento.id, formData as UpdateEventoDto);
      showEditModal = false;
      selectedEvento = null;
      await loadEventos(currentPage);
    } catch (err) {
      error = handleApiError(err);
    } finally {
      loading = false;
    }
  }
  
  async function handleDelete() {
    if (!selectedEvento) return;
    
    try {
      loading = true;
      await eventoService.remove(selectedEvento.id);
      showDeleteModal = false;
      selectedEvento = null;
      await loadEventos(currentPage);
    } catch (err) {
      error = handleApiError(err);
    } finally {
      loading = false;
    }
  }
  
  async function toggleDisponibilidad(evento: Evento) {
    try {
      await eventoService.toggleDisponibilidad(evento.id);
      await loadEventos(currentPage);
    } catch (err) {
      error = handleApiError(err);
    }
  }
  
  function closeModal() {
    showCreateModal = false;
    showEditModal = false;
    showDeleteModal = false;
    selectedEvento = null;
    formData = { 
      empresaId: empresas[0]?.id || 0, 
      nombre: '', 
      fechaEvento: '', 
      mapaSvgPath: '' 
    };
  }
  
  function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
</script>

<svelte:head>
  <title>Eventos - Sistema de Reservas</title>
</svelte:head>

<div class="min-h-screen bg-gray-50">
  <!-- Header -->
  <header class="bg-white shadow-sm border-b border-gray-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <div class="flex items-center">
          <Calendar class="h-8 w-8 text-primary-600" />
          <h1 class="ml-3 text-2xl font-bold text-gray-900">Eventos</h1>
        </div>
        
        <Button on:click={openCreateModal}>
          <Plus class="h-4 w-4" />
          Nuevo Evento
        </Button>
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
              <Calendar class="h-6 w-6 text-primary-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Total Eventos</p>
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
                {eventos.filter(e => e.disponible).length}
              </p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div class="flex items-center">
            <div class="p-3 bg-blue-100 rounded-lg">
              <Users class="h-6 w-6 text-blue-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Total Asientos</p>
              <p class="text-2xl font-bold text-gray-900">
                {eventos.reduce((sum, ev) => sum + (ev._count?.ubicaciones || 0), 0)}
              </p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div class="flex items-center">
            <div class="p-3 bg-purple-100 rounded-lg">
              <Building2 class="h-6 w-6 text-purple-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Empresas</p>
              <p class="text-2xl font-bold text-gray-900">{empresas.length}</p>
            </div>
          </div>
        </Card>
      </div>
    {/if}
    
    <!-- Table -->
    <Card padding="none">
      {#if loading && eventos.length === 0}
        <TableSkeleton rows={itemsPerPage} columns={7} />
      {:else}
        <Table 
          {data}
          columns={tableColumns}
          {loading}
          emptyMessage="No hay eventos registrados"
        >
          {#snippet body()}
            {#each eventos as evento}
              <tr class="hover:bg-gray-50 transition-colors duration-150">
                <td class="px-4 py-3 text-sm text-gray-900">{evento.id}</td>
                <td class="px-4 py-3 text-sm font-medium text-gray-900">{evento.nombre}</td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  <div class="flex items-center">
                    <Building2 class="h-4 w-4 mr-2 text-gray-400" />
                    {evento.empresa?.nombre || 'N/A'}
                  </div>
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  {formatDate(evento.fechaEvento)}
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  <Badge 
                    variant={evento.disponible ? 'success' : 'error'}
                    size="sm"
                  >
                    {evento.disponible ? 'Disponible' : 'No disponible'}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  <Badge variant="primary" size="sm">
                    {evento._count?.ubicaciones || 0} asientos
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  <div class="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      on:click={() => toggleDisponibilidad(evento)}
                      aria-label={evento.disponible ? "Desactivar evento" : "Activar evento"}
                      class="hover:bg-yellow-50 hover:text-yellow-600 transition-colors"
                    >
                      <Power class="h-4 w-4" />
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      on:click={() => openEditModal(evento)}
                      aria-label="Editar evento"
                      class="hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    >
                      <Edit2 class="h-4 w-4" />
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      on:click={() => openDeleteModal(evento)}
                      aria-label="Eliminar evento"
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

<!-- Create Modal -->
<Modal bind:open={showCreateModal} title="Nuevo Evento" on:close={closeModal}>
  <div slot="body">
    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Empresa</label>
        <select 
          bind:value={formData.empresaId}
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        >
          {#each empresas as empresa}
            <option value={empresa.id}>{empresa.nombre}</option>
          {/each}
        </select>
      </div>
      
      <Input
        bind:value={formData.nombre}
        label="Nombre del Evento"
        placeholder="Ingrese el nombre del evento"
        required
      />
      
      <Input
        type="date"
        bind:value={formData.fechaEvento}
        label="Fecha del Evento"
        required
      />
      
      <Input
        bind:value={formData.mapaSvgPath}
        label="Ruta del Mapa SVG"
        placeholder="uploads/mapas/evento.svg"
      />
    </div>
  </div>
  
  <div slot="footer">
    <Button variant="outline" on:click={closeModal}>Cancelar</Button>
    <Button on:click={handleCreate} disabled={loading}>
      {#if loading}
        <Loading size="sm" text="Creando..." />
      {:else}
        Crear Evento
      {/if}
    </Button>
  </div>
</Modal>

<!-- Edit Modal -->
<Modal bind:open={showEditModal} title="Editar Evento" on:close={closeModal}>
  <div slot="body">
    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Empresa</label>
        <select 
          bind:value={formData.empresaId}
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        >
          {#each empresas as empresa}
            <option value={empresa.id}>{empresa.nombre}</option>
          {/each}
        </select>
      </div>
      
      <Input
        bind:value={formData.nombre}
        label="Nombre del Evento"
        placeholder="Ingrese el nombre del evento"
        required
      />
      
      <Input
        type="date"
        bind:value={formData.fechaEvento}
        label="Fecha del Evento"
        required
      />
      
      <Input
        bind:value={formData.mapaSvgPath}
        label="Ruta del Mapa SVG"
        placeholder="uploads/mapas/evento.svg"
      />
    </div>
  </div>
  
  <div slot="footer">
    <Button variant="outline" on:click={closeModal}>Cancelar</Button>
    <Button on:click={handleUpdate} disabled={loading}>
      {#if loading}
        <Loading size="sm" text="Actualizando..." />
      {:else}
        Actualizar Evento
      {/if}
    </Button>
  </div>
</Modal>

<!-- Delete Modal -->
<Modal bind:open={showDeleteModal} title="Eliminar Evento" on:close={closeModal}>
  <div slot="body">
    <div class="text-center">
      <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
        <Trash2 class="h-6 w-6 text-red-600" />
      </div>
      
      <h3 class="text-lg font-medium text-gray-900 mb-2">
        ¿Eliminar "{selectedEvento?.nombre}"?
      </h3>
      
      <p class="text-sm text-gray-500 mb-4">
        Esta acción no se puede deshacer. El evento será eliminado permanentemente del sistema.
      </p>
      
      {#if selectedEvento?._count?.ubicaciones && selectedEvento._count.ubicaciones > 0}
        <div class="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p class="text-sm text-yellow-800">
            ⚠️ Este evento tiene {selectedEvento._count.ubicaciones} asientos asociados. 
            Se eliminarán todas las ubicaciones relacionadas.
          </p>
        </div>
      {/if}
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
        Eliminar Evento
      {/if}
    </Button>
  </div>
</Modal>
