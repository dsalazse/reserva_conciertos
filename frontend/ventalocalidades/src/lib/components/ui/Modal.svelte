<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import { cn } from '$lib/utils/cn.js';
  import { X } from 'lucide-svelte';
  
  // Props
  export let open = false;
  export let size: 'sm' | 'md' | 'lg' | 'xl' = 'md';
  export let closeOnEscape = true;
  export let closeOnOutside = false;
  export let showCloseButton = true;
  export let title = '';
  
  // Events
  const dispatch = createEventDispatcher();
  
  // Refs
  let dialogElement: HTMLDialogElement;
  let contentElement: HTMLDivElement;
  
  // Variantes de tamaño
  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl'
  };
  
  // Clases combinadas
  $: modalClasses = cn(
    'fixed inset-0 z-50 flex items-center justify-center p-4',
    'bg-black bg-opacity-50 backdrop-blur-sm',
    'transition-all duration-300 ease-out'
  );
  
  $: contentClasses = cn(
    'relative bg-white rounded-xl shadow-2xl',
    'w-full max-h-[90vh] overflow-hidden',
    'transform transition-all duration-300 ease-out',
    sizes[size],
    open ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
  );
  
  // Control de apertura/cierre
  $: if (open && dialogElement) {
    dialogElement.showModal();
    document.body.style.overflow = 'hidden';
  } else if (!open && dialogElement) {
    dialogElement.close();
    document.body.style.overflow = '';
  }
  
  function handleClose() {
    open = false;
    dispatch('close');
  }
  
  function handleKeydown(event: KeyboardEvent) {
    if (closeOnEscape && event.key === 'Escape') {
      event.preventDefault();
      handleClose();
    }
  }
  
  function handleOutsideClick(event: MouseEvent) {
    if (closeOnOutside && event.target === dialogElement) {
      handleClose();
    }
  }
</script>

<svelte:window on:keydown={handleKeydown} />

<dialog 
  bind:this={dialogElement}
  class={modalClasses}
  on:click={handleOutsideClick}
  aria-labelledby={title ? 'modal-title' : undefined}
  aria-modal="true"
>
  <div 
    bind:this={contentElement}
    class={contentClasses}
    role="document"
  >
    <!-- Header -->
    <header class="flex items-center justify-between p-6 border-b border-gray-200 bg-gray-50">
      {#if $$slots.header}
        {@render $$slots.header()}
      {:else if title}
        <h2 id="modal-title" class="text-lg font-semibold text-gray-900">
          {title}
        </h2>
      {:else}
        <div></div>
      {/if}
      
      {#if showCloseButton}
        <button
          type="button"
          class="rounded-lg p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
          on:click={handleClose}
          aria-label="Cerrar modal"
        >
          <X class="h-5 w-5" />
        </button>
      {/if}
    </header>
    
    <!-- Body -->
    <main class="flex-1 overflow-y-auto p-6">
      {#if $$slots.body}
        {@render $$slots.body()}
      {/if}
    </main>
    
    <!-- Footer -->
    {#if $$slots.footer}
      <footer class="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
        {@render $$slots.footer()}
      </footer>
    {/if}
  </div>
</dialog>
