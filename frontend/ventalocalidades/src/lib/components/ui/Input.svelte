<script lang="ts">
  import { createEvent, createSlot } from 'svelte';
  import { cn } from '$lib/utils/cn.js';
  
  // Props
  export let type: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' = 'text';
  export let placeholder = '';
  export let value = '';
  export let disabled = false;
  export let readonly = false;
  export let required = false;
  export let error = '';
  export let label = '';
  export let helperText = '';
  export let size: 'sm' | 'md' | 'lg' = 'md';
  export let variant: 'default' | 'filled' = 'default';
  
  // Events
  const input = createEvent();
  const change = createEvent();
  const focus = createEvent();
  const blur = createEvent();
  
  // ID único para accesibilidad
  let inputId = `input-${Math.random().toString(36).substr(2, 9)}`;
  
  // Variantes de tamaño
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-4 py-3 text-lg'
  };
  
  // Variantes de estilo
  const variants = {
    default: 'border border-gray-300 bg-white focus:border-primary-500 focus:ring-primary-500',
    filled: 'border-0 bg-gray-100 focus:bg-white focus:ring-2 focus:ring-primary-500'
  };
  
  // Clases combinadas
  $: inputClasses = cn(
    'block w-full rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-0',
    sizes[size],
    variants[variant],
    disabled && 'opacity-50 cursor-not-allowed bg-gray-50',
    readonly && 'bg-gray-50 cursor-default',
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
  
  function handleInput(event: Event) {
    const target = event.target as HTMLInputElement;
    value = target.value;
    input(event);
  }
  
  function handleChange(event: Event) {
    change(event);
  }
</script>

<div class="space-y-2">
  {#if label}
    <label 
      for={inputId} 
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
    <input
      id={inputId}
      {type}
      {placeholder}
      {value}
      {disabled}
      {readonly}
      {required}
      class={inputClasses}
      class:pr-10={error}
      on:input={handleInput}
      on:change={handleChange}
      on:focus={focus}
      on:blur={blur}
      aria-invalid={!!error}
      aria-describedby={error || helperText ? `${inputId}-help` : undefined}
    />
    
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
    <p id={`${inputId}-help`} class={helperClasses}>
      {error || helperText}
    </p>
  {/if}
</div>
