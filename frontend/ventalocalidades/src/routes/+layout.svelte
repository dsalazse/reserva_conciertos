<script lang="ts">
  import '../app.css';
  import { page } from '$app/stores';
  import { Button } from '$lib/components/ui';
  import { Building2, Calendar, MapPin, Users, Settings, Menu, X } from 'lucide-svelte';
  
  let { children } = $props();
  let mobileMenuOpen = false;
  
  // Navigation items
  const navItems = [
    { href: '/empresas', label: 'Empresas', icon: Building2 },
    { href: '/eventos', label: 'Eventos', icon: Calendar },
    { href: '/zonas', label: 'Zonas', icon: MapPin },
    { href: '/ubicaciones', label: 'Ubicaciones', icon: Users },
    { href: '/reservas', label: 'Reservas', icon: Settings }
  ];
  
  function toggleMobileMenu() {
    mobileMenuOpen = !mobileMenuOpen;
  }
  
  function closeMobileMenu() {
    mobileMenuOpen = false;
  }
  
  // Close mobile menu when route changes
  $effect(() => {
    if ($page.url.pathname) {
      closeMobileMenu();
    }
  });
</script>

<svelte:head>
  <meta name="description" content="Sistema de Reserva de Conciertos" />
</svelte:head>

<div class="min-h-screen bg-gray-50">
  <!-- Navigation -->
  <nav class="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between h-16">
        <!-- Logo -->
        <div class="flex items-center">
          <a href="/" class="flex items-center space-x-3">
            <div class="p-2 bg-primary-600 rounded-lg">
              <Building2 class="h-6 w-6 text-white" />
            </div>
            <div class="hidden sm:block">
              <h1 class="text-xl font-bold text-gray-900">ReservaConciertos</h1>
              <p class="text-xs text-gray-500">Sistema de Gestión</p>
            </div>
          </a>
        </div>
        
        <!-- Desktop Navigation -->
        <div class="hidden md:flex items-center space-x-1">
          {#each navItems as item}
            <a
              href={item.href}
              class="flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200
                {$page.url.pathname === item.href 
                  ? 'bg-primary-100 text-primary-700' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'}"
            >
              <svelte:component this={item.icon} class="h-4 w-4 mr-2" />
              {item.label}
            </a>
          {/each}
        </div>
        
        <!-- Mobile menu button -->
        <div class="md:hidden flex items-center">
          <Button
            variant="ghost"
            size="sm"
            on:click={toggleMobileMenu}
            aria-label="Abrir menú"
          >
            {#if mobileMenuOpen}
              <X class="h-5 w-5" />
            {:else}
              <Menu class="h-5 w-5" />
            {/if}
          </Button>
        </div>
      </div>
    </div>
    
    <!-- Mobile Navigation -->
    {#if mobileMenuOpen}
      <div class="md:hidden border-t border-gray-200 bg-white">
        <div class="px-2 pt-2 pb-3 space-y-1">
          {#each navItems as item}
            <a
              href={item.href}
              class="flex items-center px-3 py-2 rounded-lg text-base font-medium transition-colors duration-200
                {$page.url.pathname === item.href 
                  ? 'bg-primary-100 text-primary-700' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'}"
            >
              <svelte:component this={item.icon} class="h-5 w-5 mr-3" />
              {item.label}
            </a>
          {/each}
        </div>
      </div>
    {/if}
  </nav>
  
  <!-- Main Content -->
  <main id="main-content" class="py-6">
    {@render children()}
  </main>
  
  <!-- Footer -->
  <footer class="bg-white border-t border-gray-200 mt-auto">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="text-center text-sm text-gray-500">
        <p>&copy; 2024 ReservaConciertos. Todos los derechos reservados.</p>
        <p class="mt-1">
          Desarrollado con 
          <span class="text-red-500">♥</span> 
          usando SvelteKit y Tailwind CSS
        </p>
      </div>
    </div>
  </footer>
</div>
