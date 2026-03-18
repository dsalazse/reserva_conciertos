<script lang="ts">
  import { cn } from '$lib/utils/cn.js';
  
  // Props
  export let padding: 'none' | 'sm' | 'md' | 'lg' = 'md';
  export let shadow: 'none' | 'sm' | 'md' | 'lg' = 'md';
  export let border = true;
  export let rounded: 'none' | 'sm' | 'md' | 'lg' = 'md';
  
  // Variantes de padding
  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  };
  
  // Variantes de sombra
  const shadows = {
    none: '',
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-lg'
  };
  
  // Variantes de border radius
  const roundeds = {
    none: '',
    sm: 'rounded-sm',
    md: 'rounded-lg',
    lg: 'rounded-xl'
  };
  
  // Clases combinadas
  $: cardClasses = cn(
    'bg-white',
    paddings[padding],
    shadows[shadow],
    border && 'border border-gray-200',
    roundeds[rounded],
    'transition-all duration-200'
  );
</script>

<div class={cardClasses} role="region">
  {#if $$slots.header}
    <div class="mb-4 last:mb-0">
      {@render $$slots.header()}
    </div>
  {/if}
  
  <div class="mb-4 last:mb-0">
    {@render children()}
  </div>
  
  {#if $$slots.footer}
    <div class="mt-auto pt-4 border-t border-gray-100">
      {@render $$slots.footer()}
    </div>
  {/if}
</div>
