<script lang="ts">
  import { cn } from '$lib/utils/cn.js';
  
  // Props
  export let options: Array<{ value: string | number; label: string }> = [];
  export let value: string | number = '';
  export let placeholder = 'Seleccionar opción';
  export let disabled = false;
  export let required = false;
  export let error = '';
  export let label = '';
  export let helperText = '';
  export let size: 'sm' | 'md' | 'lg' = 'md';
  
  // ID único para accesibilidad
  let selectId = `select-${Math.random().toString(36).substr(2, 9)}`;
  
  // Variantes de tamaño
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-4 py-3 text-lg'
  };
  
  // Clases combinadas
  $: selectClasses = cn(
    'block w-full rounded-lg border border-gray-300 bg-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500',
    sizes[size],
    disabled && 'opacity-50 cursor-not-allowed bg-gray-50',
    error && 'border-red-500 focus:border-red-500 focus:ring-red-500'
  );
  
  $: labelClasses = cn(
    'block text-sm font-medium mb-2 transition-colors duration-200',
    error ? 'text-red-700' : 'text-gray-700'
  );
  
  $: helperClasses = cn(
    'text-xs mt-1 transition-colors duration-200',
    error ? 'text-red-600' : 'text-gray-500'
  );
  
  function handleChange(event: Event) {
    const target = event.target as HTMLSelectElement;
    value = target.value;
  }
</script>

<div class="space-y-2">
  {#if label}
    <label 
      for={selectId} 
      class={labelClasses}
      class:required
    >
      {label}
      {#if required}
        <span class="text-red-500 ml-1" aria-label="Campo requerido">*</span>
      {/if}
    </label>
  {/if}
  
  <div class="relative">
    <select
      id={selectId}
      {value}
      {disabled}
      {required}
      class={selectClasses}
      class:pr-10={error}
      on:change={handleChange}
      aria-invalid={!!error}
      aria-describedby={error || helperText ? `${selectId}-help` : undefined}
    >
      <option value="" disabled selected={!value}>
        {placeholder}
      </option>
      {#each options as option}
        <option value={option.value}>
          {option.label}
        </option>
      {/each}
    </select>
    
    {#if error}
      <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
        <svg 
          class="h-5 w-5 text-red-500" 
          xmlns="http://www.w3.org/2000/svg" 
          viewBox="0 0 20 20" 
          fill="currentColor"
          aria-hidden="true"
        >
          <path 
            fill-rule="evenodd" 
            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" 
            clip-rule="evenodd" 
          />
        </svg>
      </div>
    {/if}
  </div>
  
  {#if error || helperText}
    <p id={`${selectId}-help`} class={helperClasses}>
      {error || helperText}
    </p>
  {/if}
</div>
