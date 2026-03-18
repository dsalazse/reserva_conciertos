<script lang="ts">
  import { onMount } from 'svelte';
  import { zonaService } from '$lib/services/zona.service';
  import { eventoService } from '$lib/services/evento.service';
  import { api, handleApiError } from '$lib/stores/api';
  import type { Zona, CreateZonaDto, UpdateZonaDto, Evento } from '$lib/types/api';
  
  // Importar componentes UI
  import { Button, Card, Input, Select, Badge, Modal, Table, Loading, Pagination, CardSkeleton, TableSkeleton, Alert } from '$lib/components/ui';
  import { Plus, Edit2, Trash2, MapPin, Calendar, Users, Palette, DollarSign, Layers } from 'lucide-svelte';
  
  // Estado del componente
  let zonas: Zona[] = [];
  let eventos: Evento[] = [];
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
  let selectedZona: Zona | null = null;
  
  // Formularios
  let formData: CreateZonaDto = {
    eventoId: 0,
    precioBase: 0,
    colorHex: '#3B82F6',
    capacidad: 0
  };
  
  // Configuración de la tabla
  const tableColumns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'nombre', label: 'Nombre', sortable: true },
    { key: 'evento.nombre', label: 'Evento', sortable: true },
    { key: 'precioBase', label: 'Precio', sortable: true },
    { key: 'colorHex', label: 'Color', sortable: false },
    { key: 'capacidad', label: 'Capacidad', sortable: true },
    { key: '_count.ubicaciones', label: 'Ocupadas', sortable: true },
    { key: 'acciones', label: 'Acciones', sortable: false }
  ];
  
  // Cargar datos iniciales
  onMount(async () => {
    await Promise.all([
      loadZonas(),
      loadEventos()
    ]);
  });
  
  async function loadZonas(page: number = 1) {
    try {
      loading = true;
      error = '';
      
      const response = await zonaService.findAll({
        page,
        limit: itemsPerPage
      });
      
      zonas = response.data;
      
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
  
  async function loadEventos() {
    try {
      const response = await eventoService.findAll();
      eventos = response.data;
    } catch (err) {
      console.error('Error loading eventos:', err);
    }
  }
  
  function handlePageChange(page: number) {
    loadZonas(page);
  }
  
  function openCreateModal() {
    formData = { 
      eventoId: eventos[0]?.id || 0, 
      precioBase: 50, 
      colorHex: '#3B82F6', 
      capacidad: 100 
    };
    showCreateModal = true;
  }
  
  function openEditModal(zona: Zona) {
    selectedZona = zona;
    formData = {
      eventoId: zona.eventoId,
      precioBase: parseFloat(zona.precioBase),
      colorHex: zona.colorHex,
      capacidad: zona.capacidad
    };
    showEditModal = true;
  }
  
  function openDeleteModal(zona: Zona) {
    selectedZona = zona;
    showDeleteModal = true;
  }
  
  async function handleCreate() {
    try {
      loading = true;
      await zonaService.create(formData);
      showCreateModal = false;
      await loadZonas(currentPage);
    } catch (err) {
      error = handleApiError(err);
    } finally {
      loading = false;
    }
  }
  
  async function handleUpdate() {
    if (!selectedZona) return;
    
    try {
      loading = true;
      await zonaService.update(selectedZona.id, formData as UpdateZonaDto);
      showEditModal = false;
      selectedZona = null;
      await loadZonas(currentPage);
    } catch (err) {
      error = handleApiError(err);
    } finally {
      loading = false;
    }
  }
  
  async function handleDelete() {
    if (!selectedZona) return;
    
    try {
      loading = true;
      await zonaService.remove(selectedZona.id);
      showDeleteModal = false;
      selectedZona = null;
      await loadZonas(currentPage);
    } catch (err) {
      error = handleApiError(err);
    } finally {
      loading = false;
    }
  }
  
  function closeModal() {
    showCreateModal = false;
    showEditModal = false;
    showDeleteModal = false;
    selectedZona = null;
    formData = { 
      eventoId: eventos[0]?.id || 0, 
      precioBase: 50, 
      colorHex: '#3B82F6', 
      capacidad: 100 
    };
  }
  
  function formatCurrency(amount: string | number): string {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(num);
  }
  
  function getOcupacionPercentage(zona: Zona): number {
    const total = zona.capacidad;
    const ocupadas = zona._count?.ubicaciones || 0;
    return total > 0 ? Math.round((ocupadas / total) * 100) : 0;
  }
</script>

<svelte:head>
  <title>Zonas - Sistema de Reservas</title>
</svelte:head>

<div class="min-h-screen bg-gray-50">
  <!-- Header -->
  <header class="bg-white shadow-sm border-b border-gray-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <div class="flex items-center">
          <MapPin class="h-8 w-8 text-primary-600" />
          <h1 class="ml-3 text-2xl font-bold text-gray-900">Zonas</h1>
        </div>
        
        <Button on:click={openCreateModal}>
          <Plus class="h-4 w-4" />
          Nueva Zona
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
              <MapPin class="h-6 w-6 text-primary-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Total Zonas</p>
              <p class="text-2xl font-bold text-gray-900">{totalItems}</p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div class="flex items-center">
            <div class="p-3 bg-green-100 rounded-lg">
              <DollarSign class="h-6 w-6 text-green-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Precio Promedio</p>
              <p class="text-2xl font-bold text-gray-900">
                {formatCurrency(
                  zonas.length > 0 
                    ? zonas.reduce((sum, z) => sum + parseFloat(z.precioBase), 0) / zonas.length 
                    : 0
                )}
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
              <p class="text-sm font-medium text-gray-600">Capacidad Total</p>
              <p class="text-2xl font-bold text-gray-900">
                {zonas.reduce((sum, z) => sum + z.capacidad, 0).toLocaleString()}
              </p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div class="flex items-center">
            <div class="p-3 bg-purple-100 rounded-lg">
              <Layers class="h-6 w-6 text-purple-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Eventos</p>
              <p class="text-2xl font-bold text-gray-900">{eventos.length}</p>
            </div>
          </div>
        </Card>
      </div>
    {/if}
    
    <!-- Table -->
    <Card padding="none">
      {#if loading && zonas.length === 0}
        <TableSkeleton rows={itemsPerPage} columns={8} />
      {:else}
        <Table 
          {data}
          columns={tableColumns}
          {loading}
          emptyMessage="No hay zonas registradas"
        >
          {#snippet body()}
            {#each zonas as zona}
              <tr class="hover:bg-gray-50 transition-colors duration-150">
                <td class="px-4 py-3 text-sm text-gray-900">{zona.id}</td>
                <td class="px-4 py-3 text-sm font-medium text-gray-900">{zona.nombre}</td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  <div class="flex items-center">
                    <Calendar class="h-4 w-4 mr-2 text-gray-400" />
                    {zona.evento?.nombre || 'N/A'}
                  </div>
                </td>
                <td class="px-4 py-3 text-sm text-gray-900 font-medium">
                  {formatCurrency(zona.precioBase)}
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  <div class="flex items-center">
                    <div 
                      class="w-4 h-4 rounded-full mr-2 border border-gray-300"
                      style="background-color: {zona.colorHex}"
                    ></div>
                    <code class="text-xs bg-gray-100 px-2 py-1 rounded">
                      {zona.colorHex}
                    </code>
                  </div>
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  <div class="flex items-center">
                    <span class="mr-2">{zona.capacidad}</span>
                    <div class="w-20 bg-gray-200 rounded-full h-2">
                      <div 
                        class="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style="width: {getOcupacionPercentage(zona)}%"
                      ></div>
                    </div>
                    <span class="ml-2 text-xs text-gray-500">
                      {getOcupacionPercentage(zona)}%
                    </span>
                  </div>
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  <Badge variant="primary" size="sm">
                    {zona._count?.ubicaciones || 0} ubicaciones
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  <div class="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      on:click={() => openEditModal(zona)}
                      aria-label="Editar zona"
                      class="hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    >
                      <Edit2 class="h-4 w-4" />
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      on:click={() => openDeleteModal(zona)}
                      aria-label="Eliminar zona"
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
                  <Calendar class="h-4 w-4 mr-2 text-gray-400" />
                  {zona.evento?.nombre || 'N/A'}
                </div>
              </td>
              <td class="px-4 py-3 text-sm font-medium text-gray-900">
                {formatCurrency(zona.precioBase)}
              </td>
              <td class="px-4 py-3 text-sm text-gray-500">
                <div class="flex items-center">
                  <div 
                    class="w-6 h-6 rounded border border-gray-300 mr-2" 
                    style="background-color: {zona.colorHex}"
                  ></div>
                  <span class="text-xs font-mono">{zona.colorHex}</span>
                </div>
              </td>
              <td class="px-4 py-3 text-sm text-gray-500">
                <div class="flex items-center">
                  <Users class="h-4 w-4 mr-1 text-gray-400" />
                  {zona.capacidad.toLocaleString()}
                </div>
              </td>
              <td class="px-4 py-3 text-sm text-gray-500">
                <div class="flex items-center space-x-2">
                  <div class="flex-1">
                    <div class="flex items-center justify-between text-xs text-gray-600 mb-1">
                      <span>{zona._count?.ubicaciones || 0}</span>
                      <span>{getOcupacionPercentage(zona)}%</span>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        class="bg-primary-600 h-2 rounded-full transition-all duration-300" 
                        style="width: {getOcupacionPercentage(zona)}%"
                      ></div>
                    </div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 text-sm text-gray-500">
                <div class="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    on:click={() => openEditModal(zona)}
                    aria-label="Editar zona"
                  >
                    <Edit2 class="h-4 w-4" />
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    on:click={() => openDeleteModal(zona)}
                    aria-label="Eliminar zona"
                  >
                    <Trash2 class="h-4 w-4" />
                  </Button>
                </div>
              </td>
            </tr>
          {/each}
        {/snippet}
      </Table>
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
<Modal bind:open={showCreateModal} title="Nueva Zona" on:close={closeModal}>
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
      
      <Input
        type="number"
        bind:value={formData.precioBase}
        label="Precio Base"
        placeholder="50000"
        min="0"
        step="1000"
        required
      />
      
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Color de la Zona</label>
        <div class="flex items-center space-x-3">
          <input 
            type="color" 
            bind:value={formData.colorHex}
            class="h-10 w-20 border border-gray-300 rounded cursor-pointer"
          />
          <Input
            bind:value={formData.colorHex}
            placeholder="#3B82F6"
            class="flex-1"
          />
        </div>
      </div>
      
      <Input
        type="number"
        bind:value={formData.capacidad}
        label="Capacidad"
        placeholder="100"
        min="1"
        required
      />
    </div>
  </div>
  
  <div slot="footer">
    <Button variant="outline" on:click={closeModal}>Cancelar</Button>
    <Button on:click={handleCreate} disabled={loading}>
      {#if loading}
        <Loading size="sm" text="Creando..." />
      {:else}
        Crear Zona
      {/if}
    </Button>
  </div>
</Modal>

<!-- Edit Modal -->
<Modal bind:open={showEditModal} title="Editar Zona" on:close={closeModal}>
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
      
      <Input
        type="number"
        bind:value={formData.precioBase}
        label="Precio Base"
        placeholder="50000"
        min="0"
        step="1000"
        required
      />
      
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Color de la Zona</label>
        <div class="flex items-center space-x-3">
          <input 
            type="color" 
            bind:value={formData.colorHex}
            class="h-10 w-20 border border-gray-300 rounded cursor-pointer"
          />
          <Input
            bind:value={formData.colorHex}
            placeholder="#3B82F6"
            class="flex-1"
          />
        </div>
      </div>
      
      <Input
        type="number"
        bind:value={formData.capacidad}
        label="Capacidad"
        placeholder="100"
        min="1"
        required
      />
    </div>
  </div>
  
  <div slot="footer">
    <Button variant="outline" on:click={closeModal}>Cancelar</Button>
    <Button on:click={handleUpdate} disabled={loading}>
      {#if loading}
        <Loading size="sm" text="Actualizando..." />
      {:else}
        Actualizar Zona
      {/if}
    </Button>
  </div>
</Modal>

<!-- Delete Modal -->
<Modal bind:open={showDeleteModal} title="Eliminar Zona" on:close={closeModal}>
  <div slot="body">
    <div class="text-center">
      <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
        <Trash2 class="h-6 w-6 text-red-600" />
      </div>
      
      <h3 class="text-lg font-medium text-gray-900 mb-2">
        ¿Eliminar Zona {selectedZona?.id}?
      </h3>
      
      <p class="text-sm text-gray-500 mb-4">
        Esta acción no se puede deshacer. La zona será eliminada permanentemente del sistema.
      </p>
      
      {#if selectedZona?._count?.ubicaciones && selectedZona._count.ubicaciones > 0}
        <div class="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p class="text-sm text-yellow-800">
            ⚠️ Esta zona tiene {selectedZona._count.ubicaciones} ubicaciones asociadas. 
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
        Eliminar Zona
      {/if}
    </Button>
  </div>
</Modal>
