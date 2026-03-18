<script lang="ts">
  import { Skeleton } from './Skeleton.svelte';
  
  // Props
  export let lines = 3;
  export let showAvatar = false;
  export let showTitle = true;
  export let showSubtitle = false;
  export let padding = 'normal';
  
  const paddingClasses = {
    none: '',
    sm: 'p-4',
    normal: 'p-6',
    lg: 'p-8'
  };
</script>

<div class="bg-white rounded-lg shadow-sm border border-gray-200 {paddingClasses[padding]}">
  {#if showAvatar}
    <div class="flex items-center space-x-4 mb-4">
      <Skeleton width="40px" height="40px" rounded={true} />
      <div class="flex-1">
        <Skeleton width="60%" height="16px" />
        <Skeleton width="40%" height="12px" class="mt-2" />
      </div>
    </div>
  {:else if showTitle}
    <Skeleton width="40%" height="20px" class="mb-4" />
    {#if showSubtitle}
      <Skeleton width="30%" height="14px" class="mb-6" />
    {/if}
  {/if}
  
  {#each Array(lines) as _, i}
    <Skeleton 
      width={i === lines - 1 ? '80%' : '100%'} 
      height="16px" 
      class={i > 0 ? 'mt-2' : ''}
    />
  {/each}
</div>
