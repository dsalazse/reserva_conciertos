<script lang="ts">
  import { cn } from '$lib/utils/cn.js';
  
  // Props
  export let variant: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info' = 'primary';
  export let size: 'sm' | 'md' | 'lg' = 'md';
  export let rounded = true;
  
  // Variantes de color
  const variants = {
    primary: 'bg-primary-100 text-primary-800 border-primary-200',
    secondary: 'bg-gray-100 text-gray-800 border-gray-200',
    success: 'bg-green-100 text-green-800 border-green-200',
    warning: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    error: 'bg-red-100 text-red-800 border-red-200',
    info: 'bg-blue-100 text-blue-800 border-blue-200'
  };
  
  // Tamaños
  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-0.5 text-sm',
    lg: 'px-3 py-1 text-base'
  };
  
  // Clases combinadas
  $: badgeClasses = cn(
    'inline-flex items-center font-medium border',
    variants[variant],
    sizes[size],
    rounded ? 'rounded-full' : 'rounded-md'
  );
</script>

<span class={badgeClasses}>
  {@render children()}
</span>
