<script lang="ts">
  import { onMount } from 'svelte';
  import { empresaService } from '$lib/services/empresa.service';
  import { api, handleApiError } from '$lib/stores/api';
  import type { Empresa, CreateEmpresaDto, UpdateEmpresaDto } from '$lib/types/api';
  
  // Importar componentes UI
  import { Button, Card, Input, Select, Badge, Modal, Table, Loading, Pagination, CardSkeleton, TableSkeleton, Alert } from '$lib/components/ui';
  import { Plus, Edit2, Trash2, Building2, Calendar } from 'lucide-svelte';
  
  // Estado del componente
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
  let selectedEmpresa: Empresa | null = null;
  
  // Formularios
  let formData: CreateEmpresaDto = {
    nombre: '',
    nit: ''
  };
  
  // Configuración de la tabla
  const tableColumns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'nombre', label: 'Nombre', sortable: true },
    { key: 'nit', label: 'NIT', sortable: true },
    { key: '_count.eventos', label: 'Eventos', sortable: true },
    { key: 'acciones', label: 'Acciones', sortable: false }
  ];
  
  // Cargar datos iniciales
  onMount(() => {
    loadEmpresas();
  });
  
  async function loadEmpresas(page: number = 1) {
    try {
      loading = true;
      error = '';
      
      const response = await empresaService.findAll({
        page,
        limit: itemsPerPage
      });
      
      empresas = response.data;
      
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
    loadEmpresas(page);
  }
  
  function openCreateModal() {
    formData = { nombre: '', nit: '' };
    showCreateModal = true;
  }
  
  function openEditModal(empresa: Empresa) {
    selectedEmpresa = empresa;
    formData = {
      nombre: empresa.nombre,
      nit: empresa.nit || ''
    };
    showEditModal = true;
  }
  
  function openDeleteModal(empresa: Empresa) {
    selectedEmpresa = empresa;
    showDeleteModal = true;
  }
  
  async function handleCreate() {
    try {
      loading = true;
      await empresaService.create(formData);
      showCreateModal = false;
      await loadEmpresas(currentPage);
    } catch (err) {
      error = handleApiError(err);
    } finally {
      loading = false;
    }
  }
  
  async function handleUpdate() {
    if (!selectedEmpresa) return;
    
    try {
      loading = true;
      await empresaService.update(selectedEmpresa.id, formData as UpdateEmpresaDto);
      showEditModal = false;
      selectedEmpresa = null;
      await loadEmpresas(currentPage);
    } catch (err) {
      error = handleApiError(err);
    } finally {
      loading = false;
    }
  }
  
  async function handleDelete() {
    if (!selectedEmpresa) return;
    
    try {
      loading = true;
      await empresaService.remove(selectedEmpresa.id);
      showDeleteModal = false;
      selectedEmpresa = null;
      await loadEmpresas(currentPage);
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
    selectedEmpresa = null;
    formData = { nombre: '', nit: '' };
  }
</script>

<svelte:head>
  <title>Empresas - Sistema de Reservas</title>
</svelte:head>

<div class="min-h-screen bg-gray-50">
  <!-- Header -->
  <header class="bg-white shadow-sm border-b border-gray-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <div class="flex items-center">
          <Building2 class="h-8 w-8 text-primary-600" />
          <h1 class="ml-3 text-2xl font-bold text-gray-900">Empresas</h1>
        </div>
        
        <Button on:click={openCreateModal}>
          <Plus class="h-4 w-4" />
          Nueva Empresa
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
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <CardSkeleton lines={2} />
        <CardSkeleton lines={2} />
        <CardSkeleton lines={2} />
      </div>
    {:else}
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <div class="flex items-center">
            <div class="p-3 bg-primary-100 rounded-lg">
              <Building2 class="h-6 w-6 text-primary-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Total Empresas</p>
              <p class="text-2xl font-bold text-gray-900">{totalItems}</p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div class="flex items-center">
            <div class="p-3 bg-green-100 rounded-lg">
              <Calendar class="h-6 w-6 text-green-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Total Eventos</p>
              <p class="text-2xl font-bold text-gray-900">
                {empresas.reduce((sum, emp) => sum + (emp._count?.eventos || 0), 0)}
              </p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div class="flex items-center">
            <div class="p-3 bg-blue-100 rounded-lg">
              <Building2 class="h-6 w-6 text-blue-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Activas</p>
              <p class="text-2xl font-bold text-gray-900">{empresas.length}</p>
            </div>
          </div>
        </Card>
      </div>
    {/if}
    
    <!-- Table -->
    <Card padding="none">
      {#if loading && empresas.length === 0}
        <TableSkeleton rows={itemsPerPage} columns={5} />
      {:else}
        <Table 
          {data}
          columns={tableColumns}
          {loading}
          emptyMessage="No hay empresas registradas"
        >
          {#snippet body()}
            {#each empresas as empresa}
              <tr class="hover:bg-gray-50 transition-colors duration-150">
                <td class="px-4 py-3 text-sm text-gray-900">{empresa.id}</td>
                <td class="px-4 py-3 text-sm font-medium text-gray-900">{empresa.nombre}</td>
                <td class="px-4 py-3 text-sm text-gray-500">{empresa.nit || 'N/A'}</td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  <Badge variant="primary" size="sm">
                    {empresa._count?.eventos || 0} eventos
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  <div class="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      on:click={() => openEditModal(empresa)}
                      aria-label="Editar empresa"
                      class="hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    >
                      <Edit2 class="h-4 w-4" />
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      on:click={() => openDeleteModal(empresa)}
                      aria-label="Eliminar empresa"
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
<Modal bind:open={showCreateModal} title="Nueva Empresa" on:close={closeModal}>
  <div slot="body">
    <div class="space-y-4">
      <Input
        bind:value={formData.nombre}
        label="Nombre de la Empresa"
        placeholder="Ingrese el nombre de la empresa"
        required
      />
      
      <Input
        bind:value={formData.nit}
        label="NIT"
        placeholder="Ingrese el NIT (opcional)"
      />
    </div>
  </div>
  
  <div slot="footer">
    <Button variant="outline" on:click={closeModal}>Cancelar</Button>
    <Button on:click={handleCreate} disabled={loading}>
      {#if loading}
        <Loading size="sm" text="Creando..." />
      {:else}
        Crear Empresa
      {/if}
    </Button>
  </div>
</Modal>

<!-- Edit Modal -->
<Modal bind:open={showEditModal} title="Editar Empresa" on:close={closeModal}>
  <div slot="body">
    <div class="space-y-4">
      <Input
        bind:value={formData.nombre}
        label="Nombre de la Empresa"
        placeholder="Ingrese el nombre de la empresa"
        required
      />
      
      <Input
        bind:value={formData.nit}
        label="NIT"
        placeholder="Ingrese el NIT (opcional)"
      />
    </div>
  </div>
  
  <div slot="footer">
    <Button variant="outline" on:click={closeModal}>Cancelar</Button>
    <Button on:click={handleUpdate} disabled={loading}>
      {#if loading}
        <Loading size="sm" text="Actualizando..." />
      {:else}
        Actualizar Empresa
      {/if}
    </Button>
  </div>
</Modal>

<!-- Delete Modal -->
<Modal bind:open={showDeleteModal} title="Eliminar Empresa" on:close={closeModal}>
  <div slot="body">
    <div class="text-center">
      <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
        <Trash2 class="h-6 w-6 text-red-600" />
      </div>
      
      <h3 class="text-lg font-medium text-gray-900 mb-2">
        ¿Eliminar "{selectedEmpresa?.nombre}"?
      </h3>
      
      <p class="text-sm text-gray-500">
        Esta acción no se puede deshacer. La empresa será eliminada permanentemente del sistema.
      </p>
      
      {#if selectedEmpresa?._count?.eventos && selectedEmpresa._count.eventos > 0}
        <div class="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p class="text-sm text-yellow-800">
            ⚠️ Esta empresa tiene {selectedEmpresa._count.eventos} eventos asociados. 
            Debe eliminar los eventos primero antes de poder eliminar la empresa.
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
      disabled={loading || (selectedEmpresa?._count?.eventos || 0) > 0}
    >
      {#if loading}
        <Loading size="sm" text="Eliminando..." />
      {:else}
        Eliminar Empresa
      {/if}
    </Button>
  </div>
</Modal>
