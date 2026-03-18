<script lang="ts">
  import { cn } from '$lib/utils/cn.js';
  
  // Props
  export let size: 'sm' | 'md' | 'lg' = 'md';
  export let color = 'primary';
  export let text = '';
  export let overlay = false;
  
  // Tamaños
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12'
  };
  
  // Colores
  const colors = {
    primary: 'text-primary-600',
    secondary: 'text-gray-600',
    white: 'text-white',
    success: 'text-green-600',
    error: 'text-red-600',
    warning: 'text-yellow-600'
  };
  
  // Clases combinadas
  $: spinnerClasses = cn(
    'animate-spin',
    sizes[size],
    colors[color]
  );
  
  $: containerClasses = cn(
    'flex items-center justify-center',
    overlay && 'fixed inset-0 bg-black bg-opacity-50 z-50',
    !overlay && 'w-full py-4'
  );
  
  $: textClasses = cn(
    'ml-3 text-sm font-medium',
    colors[color]
  );
</script>

<div class={containerClasses} role="status" aria-label="Cargando">
  <!-- Spinner SVG -->
  <svg 
    class={spinnerClasses}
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
  
  <!-- Texto opcional -->
  {#if text}
    <span class={textClasses}>{text}</span>
  {/if}
  
  <!-- Texto para lectores de pantalla -->
  <span class="sr-only">Cargando...</span>
</div>
