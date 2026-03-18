<script lang="ts">
  import { cn } from '$lib/utils/cn.js';
  import { ChevronDown, ChevronUp, ChevronsUpDown } from 'lucide-svelte';
  
  // Props
  export let data: any[] = [];
  export let columns: {
    key: string;
    label: string;
    sortable?: boolean;
    className?: string;
  }[] = [];
  export let isLoading = false;
  export let emptyMessage = 'No hay datos disponibles';
  export let striped = true;
  export let hover = true;
  export let compact = false;
  
  // Estado de ordenamiento
  let sortColumn: string | null = null;
  let sortDirection: 'asc' | 'desc' = 'asc';
  
  // Clases combinadas
  $: tableClasses = cn(
    'w-full border-collapse',
    'bg-white shadow-sm rounded-lg overflow-hidden'
  );
  
  $: headerClasses = cn(
    'bg-gray-50 border-b border-gray-200',
    compact ? 'text-xs' : 'text-sm'
  );
  
  $: rowClasses = cn(
    'border-b border-gray-100 transition-colors duration-150',
    striped && 'even:bg-gray-50',
    hover && 'hover:bg-gray-100',
    compact ? 'text-xs' : 'text-sm'
  );
  
  $: cellClasses = cn(
    'px-4 py-3 whitespace-nowrap',
    compact && 'px-3 py-2'
  );
  
  // Datos ordenados
  $: sortedData = sortColumn 
    ? [...data].sort((a, b) => {
        const aValue = a[sortColumn];
        const bValue = b[sortColumn];
        
        if (aValue === null || aValue === undefined) return 1;
        if (bValue === null || bValue === undefined) return -1;
        
        if (typeof aValue === 'string' && typeof bValue === 'string') {
          return sortDirection === 'asc' 
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue);
        }
        
        if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      })
    : data;
  
  function handleSort(columnKey: string) {
    if (sortColumn === columnKey) {
      sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      sortColumn = columnKey;
      sortDirection = 'asc';
    }
  }
  
  function getSortIcon(columnKey: string) {
    if (sortColumn !== columnKey) {
      return ChevronsUpDown;
    }
    return sortDirection === 'asc' ? ChevronUp : ChevronDown;
  }
</script>

<div class="overflow-x-auto rounded-lg border border-gray-200">
  <table class={tableClasses}>
    <!-- Header -->
    <thead class={headerClasses}>
      {#if $$slots.header}
        {@render $$slots.header()}
      {:else}
        <tr>
          {#each columns as column}
            <th 
              class={cn(
                cellClasses,
                'font-medium text-gray-700 text-left',
                column.sortable && 'cursor-pointer hover:bg-gray-100 transition-colors duration-150',
                column.className
              )}
              on:click={() => column.sortable && handleSort(column.key)}
              scope="col"
              aria-sort={sortColumn === column.key ? sortDirection : 'none'}
            >
              <div class="flex items-center gap-2">
                {column.label}
                {#if column.sortable}
                  <svelte:component 
                    this={getSortIcon(column.key)} 
                    class="h-4 w-4 text-gray-400"
                    aria-hidden="true"
                  />
                {/if}
              </div>
            </th>
          {/each}
        </tr>
      {/if}
    </thead>
    
    <!-- Body -->
    <tbody class="divide-y divide-gray-200">
      {#if isLoading}
        {#if $$slots.loading}
          {@render $$slots.loading()}
        {:else}
          <tr>
            <td colspan={columns.length} class="px-4 py-8 text-center">
              <div class="flex items-center justify-center space-x-2">
                <svg 
                  class="animate-spin h-5 w-5 text-primary-600" 
                  xmlns="http://www.w3.org/2000/svg" 
                  fill="none" 
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle 
                    class="opacity-25" 
                    cx="12" 
                    cy="12" 
                    r="10" 
                    stroke="currentColor" 
                    stroke-width="4"
                  ></circle>
                  <path 
                    class="opacity-75" 
                    fill="currentColor" 
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                <span class="text-gray-600">Cargando...</span>
              </div>
            </td>
          </tr>
        {/if}
      {:else if sortedData.length === 0}
        {#if $$slots.empty}
          {@render $$slots.empty()}
        {:else}
          <tr>
            <td colspan={columns.length} class="px-4 py-8 text-center">
              <div class="text-gray-500">
                <svg 
                  class="mx-auto h-12 w-12 text-gray-400 mb-3" 
                  xmlns="http://www.w3.org/2000/svg" 
                  fill="none" 
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path 
                    stroke-linecap="round" 
                    stroke-linejoin="round" 
                    stroke-width="2" 
                    d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                  />
                </svg>
                <p class="text-sm font-medium">{emptyMessage}</p>
              </div>
            </td>
          </tr>
        {/if}
      {:else}
        {#if $$slots.body}
          {@render $$slots.body()}
        {:else}
          {#each sortedData as row, index}
            <tr 
              class={rowClasses}
            >
              {#each columns as column}
                <td 
                  class={cn(cellClasses, column.className)}
                >
                  {row[column.key]}
                </td>
              {/each}
            </tr>
          {/each}
        {/if}
      {/if}
    </tbody>
  </table>
</div>
