<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import { cn } from '$lib/utils/cn.js';
  import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-svelte';
  
  // Props
  export let type: 'success' | 'error' | 'warning' | 'info' = 'info';
  export let title = '';
  export let message = '';
  export let duration = 5000; // ms
  export let closable = true;
  export let showIcon = true;
  
  // Events
  const dispatch = createEventDispatcher();
  
  // Estado interno
  let isVisible = false;
  let timeoutId: number;
  
  // Configuración por tipo
  const typeConfig = {
    success: {
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      textColor: 'text-green-800',
      iconColor: 'text-green-600',
      icon: CheckCircle
    },
    error: {
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      textColor: 'text-red-800',
      iconColor: 'text-red-600',
      icon: AlertCircle
    },
    warning: {
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      textColor: 'text-yellow-800',
      iconColor: 'text-yellow-600',
      icon: AlertTriangle
    },
    info: {
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      textColor: 'text-blue-800',
      iconColor: 'text-blue-600',
      icon: Info
    }
  };
  
  $: config = typeConfig[type];
  
  // Clases combinadas
  $: toastClasses = cn(
    'fixed top-4 right-4 z-50 flex items-start gap-3 p-4 rounded-lg border shadow-lg',
    'max-w-sm w-full',
    config.bgColor,
    config.borderColor,
    'transition-all duration-300 ease-out',
    isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
  );
  
  $: titleClasses = cn(
    'font-semibold',
    config.textColor
  );
  
  $: messageClasses = cn(
    'text-sm mt-1',
    config.textColor
  );
  
  // Auto-cierre
  $: if (isVisible && duration > 0) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      handleClose();
    }, duration) as unknown as number;
  }
  
  // Mostrar toast
  export function show() {
    isVisible = true;
  }
  
  // Ocultar toast
  function handleClose() {
    isVisible = false;
    setTimeout(() => {
      dispatch('close');
    }, 300);
  }
  
  // Limpiar timeout al destruir
  $: if (!isVisible) {
    clearTimeout(timeoutId);
  }
</script>

<div 
  class={toastClasses}
  role="alert"
  aria-live="polite"
  aria-atomic="true"
>
  <!-- Icono -->
  {#if showIcon}
    <div class="flex-shrink-0">
      {#if $$slots.icon}
        {@render $$slots.icon()}
      {:else}
        <svelte:component 
          this={config.icon} 
          class={cn('h-5 w-5', config.iconColor)}
          aria-hidden="true"
        />
      {/if}
    </div>
  {/if}
  
  <!-- Contenido -->
  <div class="flex-1 min-w-0">
    {#if $$slots.content}
      {@render $$slots.content()}
    {:else}
      {#if title}
        <p class={titleClasses}>{title}</p>
      {/if}
      {#if message}
        <p class={messageClasses}>{message}</p>
      {/if}
    {/if}
  </div>
  
  <!-- Botón cerrar -->
  {#if closable}
    <button
      type="button"
      class={cn(
        'flex-shrink-0 rounded-lg p-1 transition-colors duration-200',
        'hover:bg-black hover:bg-opacity-10',
        config.textColor
      )}
      on:click={handleClose}
      aria-label="Cerrar notificación"
    >
      <X class="h-4 w-4" />
    </button>
  {/if}
</div>
