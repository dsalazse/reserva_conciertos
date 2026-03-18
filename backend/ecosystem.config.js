module.exports = {
  apps: [{
    name: 'backend-reservas',     // Nombre del proceso en PM2
    script: 'dist/main.js',       // ¡OJO! Apuntamos al archivo compilado, no al .ts
    instances: 'max',             // 'max' usa todos los núcleos disponibles (o pon un número: 4)
    exec_mode: 'cluster',         // Habilita el balanceo de carga nativo
    watch: false,                 // En producción no queremos reiniciar al cambiar archivos
    max_memory_restart: '1G',     // Si una instancia consume más de 1GB RAM, se reinicia (prevención de fugas)
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
    },
    // Opcional: Rutas de logs para depurar en Linux
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    time: true                    // Pone timestamp a los logs
  }]
}