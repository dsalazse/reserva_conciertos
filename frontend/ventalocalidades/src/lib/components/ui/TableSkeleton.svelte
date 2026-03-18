<script lang="ts">
  import { Skeleton } from './Skeleton.svelte';
  
  // Props
  export let rows = 5;
  export let columns = 4;
  export let showHeader = true;
</script>

<div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
  <!-- Header -->
  {#if showHeader}
    <div class="bg-gray-50 px-6 py-3 border-b border-gray-200">
      <div class="grid gap-4" style="grid-template-columns: repeat({columns}, 1fr);">
        {#each Array(columns) as _}
          <Skeleton height="16px" width="80%" />
        {/each}
      </div>
    </div>
  {/if}
  
  <!-- Rows -->
  <div class="divide-y divide-gray-200">
    {#each Array(rows) as _}
      <div class="px-6 py-4">
        <div class="grid gap-4" style="grid-template-columns: repeat({columns}, 1fr);">
          {#each Array(columns) as _, i}
            <Skeleton 
              height="16px" 
              width={i === 0 ? '60px' : i === columns - 1 ? '100px' : '80%'} 
            />
          {/each}
        </div>
      </div>
    {/each}
  </div>
</div>
