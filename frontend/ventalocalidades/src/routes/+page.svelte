<script lang="ts">
  import { onMount } from 'svelte';
  import { api } from '$lib/stores/api';
  import { Button, Card, Loading } from '$lib/components/ui';
  import { 
    Building2, 
    Calendar, 
    MapPin, 
    Users, 
    Settings, 
    TrendingUp,
    Activity,
    DollarSign,
    Ticket
  } from 'lucide-svelte';
  
  // Estado del dashboard
  let loading = false;
  let error = '';
  let stats = {
    empresas: 0,
    eventos: 0,
    zonas: 0,
    ubicaciones: 0,
    reservas: 0
  };
  
  // Actividad reciente
  let recentActivity: any[] = [];
  
  onMount(async () => {
    await loadDashboardData();
  });
  
  async function loadDashboardData() {
    try {
      loading = true;
      error = '';
      
      // Cargar estadísticas básicas
      const [empresasRes, eventosRes] = await Promise.all([
        api.get('/empresas'),
        api.get('/eventos')
      ]);
      
      stats.empresas = empresasRes.data?.length || 0;
      stats.eventos = eventosRes.data?.length || 0;
      stats.zonas = 15; // Ejemplo - vendría de API
      stats.ubicaciones = 1000; // Ejemplo - vendría de API
      stats.reservas = 45; // Ejemplo - vendría de API
      
      // Simular actividad reciente
      recentActivity = [
        { id: 1, type: 'empresa', message: 'Nueva empresa "Teatro Principal" registrada', time: 'Hace 5 min' },
        { id: 2, type: 'evento', message: 'Concierto Sinfónico creado', time: 'Hace 15 min' },
        { id: 3, type: 'reserva', message: '5 asientos reservados para evento VIP', time: 'Hace 30 min' }
      ];
      
    } catch (err) {
      error = 'Error al cargar datos del dashboard';
      console.error('Dashboard error:', err);
    } finally {
      loading = false;
    }
  }
  
  // Cards de navegación rápida
  const quickActions = [
    {
      title: 'Empresas',
      description: 'Gestionar empresas organizadoras',
      href: '/empresas',
      icon: Building2,
      color: 'bg-blue-500',
      count: stats.empresas
    },
    {
      title: 'Eventos',
      description: 'Crear y administrar eventos',
      href: '/eventos',
      icon: Calendar,
      color: 'bg-green-500',
      count: stats.eventos
    },
    {
      title: 'Zonas',
      description: 'Configurar zonas y precios',
      href: '/zonas',
      icon: MapPin,
      color: 'bg-purple-500',
      count: stats.zonas
    },
    {
      title: 'Ubicaciones',
      description: 'Gestionar mapa de asientos',
      href: '/ubicaciones',
      icon: Users,
      color: 'bg-orange-500',
      count: stats.ubicaciones
    },
    {
      title: 'Reservas',
      description: 'Ver y gestionar reservas',
      href: '/reservas',
      icon: Settings,
      color: 'bg-red-500',
      count: stats.reservas
    }
  ];
</script>

<svelte:head>
  <title>Dashboard - Sistema de Reservas</title>
</svelte:head>

<div class="min-h-screen bg-gray-50">
  <!-- Header -->
  <header class="bg-white shadow-sm border-b border-gray-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p class="text-sm text-gray-500">Bienvenido al sistema de gestión de reservas</p>
        </div>
        
        <Button>
          <Activity class="h-4 w-4 mr-2" />
          Ver Actividad
        </Button>
      </div>
    </div>
  </header>

  <!-- Main Content -->
  <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    {#if loading}
      <div class="flex items-center justify-center py-12">
        <Loading size="lg" text="Cargando dashboard..." />
      </div>
    {:else if error}
      <div class="text-center py-12">
        <div class="text-red-500 mb-4">{error}</div>
        <Button on:click={loadDashboardData}>Reintentar</Button>
      </div>
    {:else}
      <!-- Stats Overview -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <div class="flex items-center">
            <div class="p-3 bg-blue-100 rounded-lg">
              <Building2 class="h-6 w-6 text-blue-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Empresas</p>
              <p class="text-2xl font-bold text-gray-900">{stats.empresas}</p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div class="flex items-center">
            <div class="p-3 bg-green-100 rounded-lg">
              <Calendar class="h-6 w-6 text-green-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Eventos</p>
              <p class="text-2xl font-bold text-gray-900">{stats.eventos}</p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div class="flex items-center">
            <div class="p-3 bg-purple-100 rounded-lg">
              <Ticket class="h-6 w-6 text-purple-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Asientos Totales</p>
              <p class="text-2xl font-bold text-gray-900">{stats.ubicaciones.toLocaleString()}</p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div class="flex items-center">
            <div class="p-3 bg-orange-100 rounded-lg">
              <DollarSign class="h-6 w-6 text-orange-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Reservas Activas</p>
              <p class="text-2xl font-bold text-gray-900">{stats.reservas}</p>
            </div>
          </div>
        </Card>
      </div>
      
      <!-- Quick Actions -->
      <div class="mb-8">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Acciones Rápidas</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {#each quickActions as action}
            <a 
              href={action.href}
              class="block p-6 bg-white rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-lg transition-all duration-200 group"
            >
              <div class="flex items-center mb-4">
                <div class="p-3 {action.color} rounded-lg group-hover:scale-110 transition-transform duration-200">
                  <svelte:component this={action.icon} class="h-6 w-6 text-white" />
                </div>
                <div class="ml-4">
                  <h3 class="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                    {action.title}
                  </h3>
                  <p class="text-sm text-gray-500">{action.description}</p>
                </div>
              </div>
              
              <div class="flex items-center justify-between">
                <span class="text-2xl font-bold text-gray-900">{action.count}</span>
                <span class="text-sm text-gray-500">Total</span>
              </div>
            </a>
          {/each}
        </div>
      </div>
      
      <!-- Recent Activity -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <div slot="header">
            <h3 class="text-lg font-semibold text-gray-900">Actividad Reciente</h3>
          </div>
          
          <div class="space-y-4">
            {#each recentActivity as activity}
              <div class="flex items-start space-x-3">
                <div class="p-2 bg-gray-100 rounded-full">
                  {#if activity.type === 'empresa'}
                    <Building2 class="h-4 w-4 text-blue-600" />
                  {:else if activity.type === 'evento'}
                    <Calendar class="h-4 w-4 text-green-600" />
                  {:else if activity.type === 'reserva'}
                    <Ticket class="h-4 w-4 text-orange-600" />
                  {/if}
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-medium text-gray-900">{activity.message}</p>
                  <p class="text-xs text-gray-500">{activity.time}</p>
                </div>
              </div>
            {/each}
          </div>
        </Card>
        
        <Card>
          <div slot="header">
            <h3 class="text-lg font-semibold text-gray-900">Sistema</h3>
          </div>
          
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600">Backend Status</span>
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Online
              </span>
            </div>
            
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600">WebSocket</span>
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Connected
              </span>
            </div>
            
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600">Database</span>
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Healthy
              </span>
            </div>
            
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600">Last Update</span>
              <span class="text-xs text-gray-500">Just now</span>
            </div>
          </div>
        </Card>
      </div>
    {/if}
  </main>
</div>
