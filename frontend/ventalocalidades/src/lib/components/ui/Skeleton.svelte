<script lang="ts">
  import { cn } from '$lib/utils/cn.js';
  
  // Props
  export let width = '100%';
  export let height = '1rem';
  export let rounded = true;
  
  $: skeletonClasses = cn(
    'loading-skeleton',
    rounded ? 'rounded-md' : 'rounded-none'
  );
  
  $: style = `width: ${width}; height: ${height};`;
</script>

<div 
  class={skeletonClasses}
  {style}
  role="status"
  aria-label="Cargando..."
>
  <span class="sr-only">Cargando...</span>
</div>
