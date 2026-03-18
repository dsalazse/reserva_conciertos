<script lang="ts">
  import { createEvent } from 'svelte';
  import { cn } from '$lib/utils/cn.js';
  import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-svelte';
  
  // Props
  export let currentPage = 1;
  export let totalPages = 1;
  export let totalItems = 0;
  export let itemsPerPage = 10;
  export let showInfo = true;
  export let showFirstLast = true;
  export let maxVisiblePages = 5;
  
  // Events
  const pageChange = createEvent<number>();
  
  // Calcular rango de páginas visibles
  $: visiblePages = calculateVisiblePages(currentPage, totalPages, maxVisiblePages);
  
  // Información de items
  $: startItem = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  $: endItem = Math.min(currentPage * itemsPerPage, totalItems);
  
  // Clases combinadas
  $: buttonClasses = cn(
    'relative inline-flex items-center justify-center px-3 py-2 text-sm font-medium',
    'border border-gray-300 bg-white text-gray-700',
    'hover:bg-gray-50 focus:z-20 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500',
    'transition-colors duration-200'
  );
  
  $: activeButtonClasses = cn(
    buttonClasses,
    'z-10 bg-primary-600 border-primary-600 text-white hover:bg-primary-700'
  );
  
  $: disabledButtonClasses = cn(
    buttonClasses,
    'opacity-50 cursor-not-allowed hover:bg-white'
  );
  
  function calculateVisiblePages(current: number, total: number, maxVisible: number) {
    if (total <= maxVisible) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }
    
    const halfVisible = Math.floor(maxVisible / 2);
    let start = Math.max(1, current - halfVisible);
    let end = Math.min(total, start + maxVisible - 1);
    
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    
    const pages = [];
    
    // Agregar primera página si no está visible
    if (start > 1) {
      pages.push(1);
      if (start > 2) {
        pages.push('ellipsis');
      }
    }
    
    // Agregar páginas visibles
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    // Agregar última página si no está visible
    if (end < total) {
      if (end < total - 1) {
        pages.push('ellipsis');
      }
      pages.push(total);
    }
    
    return pages;
  }
  
  function goToPage(page: number) {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      currentPage = page;
      pageChange(page);
    }
  }
  
  function goToPrevious() {
    if (currentPage > 1) {
      goToPage(currentPage - 1);
    }
  }
  
  function goToNext() {
    if (currentPage < totalPages) {
      goToPage(currentPage + 1);
    }
  }
</script>

<!-- Contenedor principal -->
<nav class="flex items-center justify-between" aria-label="Paginación">
  <!-- Información de items -->
  {#if showInfo && totalItems > 0}
    <div class="text-sm text-gray-700">
      Mostrando 
      <span class="font-medium">{startItem}</span> 
      a 
      <span class="font-medium">{endItem}</span> 
      de 
      <span class="font-medium">{totalItems}</span> 
      resultados
    </div>
  {:else}
    <div></div>
  {/if}
  
  <!-- Controles de paginación -->
  <div class="flex items-center space-x-1">
    <!-- Botón anterior -->
    <button
      class={disabledButtonClasses}
      class:rounded-l-lg={showFirstLast}
      on:click={goToPrevious}
      disabled={currentPage <= 1}
      aria-label="Página anterior"
      aria-disabled={currentPage <= 1}
    >
      <ChevronLeft class="h-4 w-4" />
    </button>
    
    <!-- Primera página -->
    {#if showFirstLast && visiblePages[0] !== 1}
      <button
        class={buttonClasses}
        on:click={() => goToPage(1)}
        aria-label="Ir a la página 1"
      >
        1
      </button>
      
      {#if visiblePages[0] > 2}
        <span class="px-3 py-2 text-sm text-gray-500">
          <MoreHorizontal class="h-4 w-4" />
        </span>
      {/if}
    {/if}
    
    <!-- Páginas visibles -->
    {#each visiblePages as page}
      {#if page === 'ellipsis'}
        <span class="px-3 py-2 text-sm text-gray-500">
          <MoreHorizontal class="h-4 w-4" />
        </span>
      {:else}
        <button
          class={page === currentPage ? activeButtonClasses : buttonClasses}
          on:click={() => goToPage(page as number)}
          aria-current={page === currentPage ? 'page' : undefined}
          aria-label={`Ir a la página ${page}`}
        >
          {page}
        </button>
      {/if}
    {/each}
    
    <!-- Última página -->
    {#if showFirstLast && visiblePages[visiblePages.length - 1] !== totalPages}
      {#if visiblePages[visiblePages.length - 1] < totalPages - 1}
        <span class="px-3 py-2 text-sm text-gray-500">
          <MoreHorizontal class="h-4 w-4" />
        </span>
      {/if}
      
      <button
        class={buttonClasses}
        on:click={() => goToPage(totalPages)}
        aria-label={`Ir a la página ${totalPages}`}
      >
        {totalPages}
      </button>
    {/if}
    
    <!-- Botón siguiente -->
    <button
      class={disabledButtonClasses}
      class:rounded-r-lg={showFirstLast}
      on:click={goToNext}
      disabled={currentPage >= totalPages}
      aria-label="Página siguiente"
      aria-disabled={currentPage >= totalPages}
    >
      <ChevronRight class="h-4 w-4" />
    </button>
  </div>
</nav>
