<script lang="ts">
  import { onMount } from 'svelte';
  import { reservaService } from '$lib/services/reserva.service';
  import { eventoService } from '$lib/services/evento.service';
  import { api, handleApiError } from '$lib/stores/api';
  import type { Reserva, CreateReservaDto, UpdateReservaDto, Evento } from '$lib/types/api';
  
  // Importar componentes UI
  import { Button, Card, Input, Select, Badge, Modal, Table, Loading, Pagination } from '$lib/components/ui';
  import { Plus, Edit2, Trash2, Calendar, Users, DollarSign, CheckCircle, XCircle, Clock, Download } from 'lucide-svelte';
  
  // Estado del componente
  let reservas: Reserva[] = [];
  let eventos: Evento[] = [];
  let loading = false;
  let error = '';
  
  // Filtros
  let filtroEvento = 0;
  let filtroEstado = '';
  
  // Paginación
  let currentPage = 1;
  let totalPages = 1;
  let totalItems = 0;
  const itemsPerPage = 15;
  
  // Modal
  let showCreateModal = false;
  let showEditModal = false;
  let showDeleteModal = false;
  let showConfirmModal = false;
  let showCancelModal = false;
  let selectedReserva: Reserva | null = null;
  
  // Formularios
  let formData: CreateReservaDto = {
    eventoId: 0,
    clienteId: 1, // Simulado - vendría de auth
    ubicacionesIds: []
  };
  
  // Configuración de la tabla
  const tableColumns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'evento.nombre', label: 'Evento', sortable: true },
    { key: 'cliente.nombre', label: 'Cliente', sortable: true },
    { key: 'total', label: 'Total', sortable: true },
    { key: 'estado', label: 'Estado', sortable: false },
    { key: 'createdAt', label: 'Fecha', sortable: true },
    { key: '_count.ubicaciones', label: 'Asientos', sortable: true },
    { key: 'acciones', label: 'Acciones', sortable: false }
  ];
  
  // Estados posibles
  const estados = [
    { value: '', label: 'Todos los estados', color: 'gray' },
    { value: 'PENDIENTE', label: 'Pendiente', color: 'yellow' },
    { value: 'CONFIRMADA', label: 'Confirmada', color: 'green' },
    { value: 'CANCELADA', label: 'Cancelada', color: 'red' }
  ];
  
  // Cargar datos iniciales
  onMount(async () => {
    await Promise.all([
      loadEventos(),
      loadReservas()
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
  
  async function loadReservas(page: number = 1) {
    try {
      loading = true;
      error = '';
      
      let response;
      
      if (filtroEvento > 0) {
        response = await reservaService.findByEvento(filtroEvento, {
          page,
          limit: itemsPerPage
        });
      } else if (filtroEstado) {
        response = await reservaService.findByEstado(filtroEstado, {
          page,
          limit: itemsPerPage
        });
      } else {
        response = await reservaService.findAll({
          page,
          limit: itemsPerPage
        });
      }
      
      reservas = response.data;
      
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
  
  function handlePageChange(page: number) {
    loadReservas(page);
  }
  
  async function handleFiltroEventoChange() {
    await loadReservas(1);
  }
  
  async function handleFiltroEstadoChange() {
    await loadReservas(1);
  }
  
  function openCreateModal() {
    formData = { 
      eventoId: filtroEvento || eventos[0]?.id || 0,
      clienteId: 1,
      ubicacionesIds: []
    };
    showCreateModal = true;
  }
  
  function openEditModal(reserva: Reserva) {
    selectedReserva = reserva;
    showEditModal = true;
  }
  
  function openDeleteModal(reserva: Reserva) {
    selectedReserva = reserva;
    showDeleteModal = true;
  }
  
  function openConfirmModal(reserva: Reserva) {
    selectedReserva = reserva;
    showConfirmModal = true;
  }
  
  function openCancelModal(reserva: Reserva) {
    selectedReserva = reserva;
    showCancelModal = true;
  }
  
  async function handleCreate() {
    try {
      loading = true;
      await reservaService.create(formData);
      showCreateModal = false;
      await loadReservas(currentPage);
    } catch (err) {
      error = handleApiError(err);
    } finally {
      loading = false;
    }
  }
  
  async function handleUpdate() {
    if (!selectedReserva) return;
    
    try {
      loading = true;
      await reservaService.update(selectedReserva.id, formData as UpdateReservaDto);
      showEditModal = false;
      selectedReserva = null;
      await loadReservas(currentPage);
    } catch (err) {
      error = handleApiError(err);
    } finally {
      loading = false;
    }
  }
  
  async function handleDelete() {
    if (!selectedReserva) return;
    
    try {
      loading = true;
      await reservaService.remove(selectedReserva.id);
      showDeleteModal = false;
      selectedReserva = null;
      await loadReservas(currentPage);
    } catch (err) {
      error = handleApiError(err);
    } finally {
      loading = false;
    }
  }
  
  async function handleConfirm() {
    if (!selectedReserva) return;
    
    try {
      loading = true;
      await reservaService.confirmar(selectedReserva.id);
      showConfirmModal = false;
      selectedReserva = null;
      await loadReservas(currentPage);
    } catch (err) {
      error = handleApiError(err);
    } finally {
      loading = false;
    }
  }
  
  async function handleCancel(motivo?: string) {
    if (!selectedReserva) return;
    
    try {
      loading = true;
      await reservaService.cancelar(selectedReserva.id, motivo);
      showCancelModal = false;
      selectedReserva = null;
      await loadReservas(currentPage);
    } catch (err) {
      error = handleApiError(err);
    } finally {
      loading = false;
    }
  }
  
  async function handleExport() {
    try {
      loading = true;
      const blob = await reservaService.exportarCSV(filtroEvento || undefined);
      
      // Crear link de descarga
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `reservas_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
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
    showConfirmModal = false;
    showCancelModal = false;
    selectedReserva = null;
    formData = { 
      eventoId: filtroEvento || eventos[0]?.id || 0,
      clienteId: 1,
      ubicacionesIds: []
    };
  }
  
  function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  }
  
  function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  
  function getEstadoColor(estado: string): string {
    const estadoConfig = estados.find(e => e.value === estado);
    return estadoConfig ? estadoConfig.color : 'gray';
  }
  
  function getEstadoIcon(estado: string) {
    switch (estado) {
      case 'CONFIRMADA': return CheckCircle;
      case 'CANCELADA': return XCircle;
      default: return Clock;
    }
  }
  
  function limpiarFiltros() {
    filtroEvento = 0;
    filtroEstado = '';
    loadReservas(1);
  }
</script>

<svelte:head>
  <title>Reservas - Sistema de Reservas</title>
</svelte:head>

<div class="min-h-screen bg-gray-50">
  <!-- Header -->
  <header class="bg-white shadow-sm border-b border-gray-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <div class="flex items-center">
          <Calendar class="h-8 w-8 text-primary-600" />
          <h1 class="ml-3 text-2xl font-bold text-gray-900">Reservas</h1>
        </div>
        
        <div class="flex items-center space-x-3">
          <Button variant="outline" on:click={handleExport}>
            <Download class="h-4 w-4 mr-2" />
            Exportar CSV
          </Button>
          
          <Button variant="outline" on:click={limpiarFiltros}>
            Limpiar Filtros
          </Button>
          
          <Button on:click={openCreateModal}>
            <Plus class="h-4 w-4" />
            Nueva Reserva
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
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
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
            bind:value={filtroEstado}
            label="Estado"
            placeholder="Todos los estados"
            options={[
              { value: '', label: 'Todos los estados' },
              ...estados.map(e => ({ value: e.value, label: e.label }))
            ]}
          />
          
          <div class="flex items-end space-x-2">
            <Button variant="outline" on:click={limpiarFiltros}>
              Limpiar
            </Button>
            <Button variant="outline" on:click={handleExport}>
              <Download class="h-4 w-4" />
              Exportar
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
              <Calendar class="h-6 w-6 text-primary-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Total Reservas</p>
              <p class="text-2xl font-bold text-gray-900">{totalItems}</p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div class="flex items-center">
            <div class="p-3 bg-green-100 rounded-lg">
              <CheckCircle class="h-6 w-6 text-green-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Confirmadas</p>
              <p class="text-2xl font-bold text-gray-900">
                {reservas.filter(r => r.estado === 'CONFIRMADA').length}
              </p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div class="flex items-center">
            <div class="p-3 bg-yellow-100 rounded-lg">
              <Clock class="h-6 w-6 text-yellow-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Pendientes</p>
              <p class="text-2xl font-bold text-gray-900">
                {reservas.filter(r => r.estado === 'PENDIENTE').length}
              </p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div class="flex items-center">
            <div class="p-3 bg-red-100 rounded-lg">
              <XCircle class="h-6 w-6 text-red-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Canceladas</p>
              <p class="text-2xl font-bold text-gray-900">
                {reservas.filter(r => r.estado === 'CANCELADA').length}
              </p>
            </div>
          </div>
        </Card>
      </div>
    {/if}
    
    <!-- Table -->
    <Card padding="none">
      {#if loading && reservas.length === 0}
        <TableSkeleton rows={itemsPerPage} columns={8} />
      {:else}
        <Table 
          {data}
          columns={tableColumns}
          {loading}
          emptyMessage="No hay reservas registradas"
        >
          {#snippet body()}
            {#each reservas as reserva}
              <tr class="hover:bg-gray-50 transition-colors duration-150">
                <td class="px-4 py-3 text-sm text-gray-900">{reserva.id}</td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  <div class="flex items-center">
                    <Calendar class="h-4 w-4 mr-2 text-gray-400" />
                    {reserva.evento?.nombre || 'N/A'}
                  </div>
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  {reserva.cliente?.nombre || 'N/A'}
                </td>
                <td class="px-4 py-3 text-sm text-gray-900 font-medium">
                  {formatCurrency(reserva.total)}
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  <Badge 
                    variant={reserva.estado === 'CONFIRMADA' ? 'success' : reserva.estado === 'CANCELADA' ? 'error' : 'warning'}
                    size="sm"
                  >
                    {#if getEstadoIcon(reserva.estado)}
                      <svelte:component this={getEstadoIcon(reserva.estado)} class="h-3 w-3 mr-1" />
                    {/if}
                    {reserva.estado}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  {formatDate(reserva.createdAt)}
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  <Badge variant="secondary" size="sm">
                    {reserva.ubicaciones?.length || 0} asientos
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  <div class="flex items-center space-x-2">
                    {#if reserva.estado === 'PENDIENTE'}
                      <Button
                        variant="ghost"
                        size="sm"
                        on:click={() => openConfirmModal(reserva)}
                        aria-label="Confirmar reserva"
                        class="hover:bg-green-50 hover:text-green-600 transition-colors"
                      >
                        <CheckCircle class="h-4 w-4" />
                      </Button>
                    {/if}
                    
                    {#if reserva.estado === 'CONFIRMADA'}
                      <Button
                        variant="ghost"
                        size="sm"
                        on:click={() => openCancelModal(reserva)}
                        aria-label="Cancelar reserva"
                        class="hover:bg-yellow-50 hover:text-yellow-600 transition-colors"
                      >
                        <XCircle class="h-4 w-4" />
                      </Button>
                    {/if}
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      on:click={() => openEditModal(reserva)}
                      aria-label="Editar reserva"
                      class="hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    >
                      <Edit2 class="h-4 w-4" />
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      on:click={() => openDeleteModal(reserva)}
                      aria-label="Eliminar reserva"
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
        </div>
        
        <div class="flex items-end">
          <Button variant="outline" class="w-full" disabled>
            <Clock class="h-4 w-4 mr-2" />
            Ver Estadísticas
          </Button>
        </div>
      </div>
    </Card>
    
    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <Card>
        <div class="flex items-center">
          <div class="p-3 bg-primary-100 rounded-lg">
            <Calendar class="h-6 w-6 text-primary-600" />
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Total Reservas</p>
            <p class="text-2xl font-bold text-gray-900">{totalItems}</p>
          </div>
        </div>
      </Card>
      
      <Card>
        <div class="flex items-center">
          <div class="p-3 bg-yellow-100 rounded-lg">
            <Clock class="h-6 w-6 text-yellow-600" />
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Pendientes</p>
            <p class="text-2xl font-bold text-gray-900">
              {reservas.filter(r => r.estado === 'PENDIENTE').length}
            </p>
          </div>
        </div>
      </Card>
      
      <Card>
        <div class="flex items-center">
          <div class="p-3 bg-green-100 rounded-lg">
            <CheckCircle class="h-6 w-6 text-green-600" />
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Confirmadas</p>
            <p class="text-2xl font-bold text-gray-900">
              {reservas.filter(r => r.estado === 'CONFIRMADA').length}
            </p>
          </div>
        </div>
      </Card>
      
      <Card>
        <div class="flex items-center">
          <div class="p-3 bg-red-100 rounded-lg">
            <XCircle class="h-6 w-6 text-red-600" />
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Canceladas</p>
            <p class="text-2xl font-bold text-gray-900">
              {reservas.filter(r => r.estado === 'CANCELADA').length}
            </p>
          </div>
        </div>
      </Card>
    </div>
    
    <!-- Table -->
    <Card padding="none">
      <Table 
        {data}
        columns={tableColumns}
        {loading}
        emptyMessage="No hay reservas registradas"
      >
        {#snippet body()}
          {#each reservas as reserva}
            <tr class="hover:bg-gray-50">
              <td class="px-4 py-3 text-sm text-gray-900">{reserva.id}</td>
              <td class="px-4 py-3 text-sm text-gray-900">
                <div class="flex items-center">
                  <Calendar class="h-4 w-4 mr-2 text-gray-400" />
                  {reserva.evento?.nombre || 'N/A'}
                </div>
              </td>
              <td class="px-4 py-3 text-sm text-gray-500">
                <div class="flex items-center">
                  <Users class="h-4 w-4 mr-2 text-gray-400" />
                  {reserva.cliente?.nombre || 'Cliente ' + reserva.clienteId}
                </div>
              </td>
              <td class="px-4 py-3 text-sm font-medium text-gray-900">
                {formatCurrency(reserva.total)}
              </td>
              <td class="px-4 py-3 text-sm text-gray-500">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                  {getEstadoColor(reserva.estado) === 'green' ? 'bg-green-100 text-green-800' : ''}
                  {getEstadoColor(reserva.estado) === 'yellow' ? 'bg-yellow-100 text-yellow-800' : ''}
                  {getEstadoColor(reserva.estado) === 'red' ? 'bg-red-100 text-red-800' : ''}
                  {getEstadoColor(reserva.estado) === 'gray' ? 'bg-gray-100 text-gray-800' : ''}
                ">
                  <svelte:component this={getEstadoIcon(reserva.estado)} class="h-3 w-3 mr-1" />
                  {reserva.estado}
                </span>
              </td>
              <td class="px-4 py-3 text-sm text-gray-500">
                {formatDate(reserva.createdAt)}
              </td>
              <td class="px-4 py-3 text-sm text-gray-500">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {reserva._count?.ubicaciones || 0} asientos
                </span>
              </td>
              <td class="px-4 py-3 text-sm text-gray-500">
                <div class="flex items-center space-x-2">
                  {#if reserva.estado === 'PENDIENTE'}
                    <Button
                      variant="ghost"
                      size="sm"
                      on:click={() => openConfirmModal(reserva)}
                      aria-label="Confirmar reserva"
                    >
                      <CheckCircle class="h-4 w-4" />
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      on:click={() => openCancelModal(reserva)}
                      aria-label="Cancelar reserva"
                    >
                      <XCircle class="h-4 w-4" />
                    </Button>
                  {/if}
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    on:click={() => openEditModal(reserva)}
                    aria-label="Editar reserva"
                  >
                    <Edit2 class="h-4 w-4" />
                  </Button>
                  
                  {#if reserva.estado === 'CANCELADA'}
                    <Button
                      variant="ghost"
                      size="sm"
                      on:click={() => openDeleteModal(reserva)}
                      aria-label="Eliminar reserva"
                    >
                      <Trash2 class="h-4 w-4" />
                    </Button>
                  {/if}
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
<Modal bind:open={showCreateModal} title="Nueva Reserva" on:close={closeModal}>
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
        <label class="block text-sm font-medium text-gray-700 mb-2">Cliente</label>
        <Input
          value="Cliente Demo"
          disabled
          helperText="En producción, se seleccionará el cliente autenticado"
        />
      </div>
      
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Asientos</label>
        <div class="p-4 border border-gray-300 rounded-lg bg-gray-50">
          <p class="text-sm text-gray-600">Seleccione los asientos desde el mapa del evento</p>
          <Button variant="outline" size="sm" class="mt-2">
            <Users class="h-4 w-4 mr-2" />
            Abrir Mapa de Asientos
          </Button>
        </div>
      </div>
    </div>
  </div>
  
  <div slot="footer">
    <Button variant="outline" on:click={closeModal}>Cancelar</Button>
    <Button on:click={handleCreate} disabled={loading || formData.ubicacionesIds.length === 0}>
      {#if loading}
        <Loading size="sm" text="Creando..." />
      {:else}
        Crear Reserva
      {/if}
    </Button>
  </div>
</Modal>

<!-- Confirm Modal -->
<Modal bind:open={showConfirmModal} title="Confirmar Reserva" on:close={closeModal}>
  <div slot="body">
    <div class="text-center">
      <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
        <CheckCircle class="h-6 w-6 text-green-600" />
      </div>
      
      <h3 class="text-lg font-medium text-gray-900 mb-2">
        ¿Confirmar Reserva #{selectedReserva?.id}?
      </h3>
      
      <p class="text-sm text-gray-500">
        Esta acción confirmará la reserva y marcará los asientos como vendidos.
        No se podrá deshacer esta acción.
      </p>
      
      {#if selectedReserva}
        <div class="mt-4 p-3 bg-gray-50 rounded-lg">
          <p class="text-sm text-gray-600">
            <strong>Total:</strong> {formatCurrency(selectedReserva.total)}<br>
            <strong>Asientos:</strong> {selectedReserva._count?.ubicaciones || 0}
          </p>
        </div>
      {/if}
    </div>
  </div>
  
  <div slot="footer">
    <Button variant="outline" on:click={closeModal}>Cancelar</Button>
    <Button 
      on:click={handleConfirm} 
      disabled={loading}
    >
      {#if loading}
        <Loading size="sm" text="Confirmando..." />
      {:else}
        Confirmar Reserva
      {/if}
    </Button>
  </div>
</Modal>

<!-- Cancel Modal -->
<Modal bind:open={showCancelModal} title="Cancelar Reserva" on:close={closeModal}>
  <div slot="body">
    <div class="text-center">
      <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
        <XCircle class="h-6 w-6 text-red-600" />
      </div>
      
      <h3 class="text-lg font-medium text-gray-900 mb-2">
        ¿Cancelar Reserva #{selectedReserva?.id}?
      </h3>
      
      <p class="text-sm text-gray-500 mb-4">
        Esta acción cancelará la reserva y liberará los asientos.
        Los asientos volverán a estar disponibles para otros clientes.
      </p>
      
      <Input
        placeholder="Motivo de cancelación (opcional)"
        helperText="Ingrese el motivo por el cual se cancela esta reserva"
      />
    </div>
  </div>
  
  <div slot="footer">
    <Button variant="outline" on:click={closeModal}>No, mantener reserva</Button>
    <Button 
      variant="danger" 
      on:click={() => handleCancel('Cancelado por administrador')} 
      disabled={loading}
    >
      {#if loading}
        <Loading size="sm" text="Cancelando..." />
      {:else}
        Sí, cancelar reserva
      {/if}
    </Button>
  </div>
</Modal>

<!-- Delete Modal -->
<Modal bind:open={showDeleteModal} title="Eliminar Reserva" on:close={closeModal}>
  <div slot="body">
    <div class="text-center">
      <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
        <Trash2 class="h-6 w-6 text-red-600" />
      </div>
      
      <h3 class="text-lg font-medium text-gray-900 mb-2">
        ¿Eliminar Reserva #{selectedReserva?.id}?
      </h3>
      
      <p class="text-sm text-gray-500">
        Esta acción eliminará permanentemente la reserva del sistema.
        Solo se pueden eliminar reservas canceladas.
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
        Eliminar Reserva
      {/if}
    </Button>
  </div>
</Modal>
