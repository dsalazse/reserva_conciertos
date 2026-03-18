import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed (Sembrado de datos)...');

  // 1. Tipos de Ubicación
  const tipoSilla = await prisma.tipoUbicacion.upsert({
    where: { id: 1 },
    update: { descripcion: 'Silla' },
    create: { descripcion: 'Silla' },
  });

  await prisma.tipoUbicacion.upsert({
    where: { id: 2 },
    update: { descripcion: 'De pie' },
    create: { descripcion: 'De pie' },
  });

  await prisma.tipoUbicacion.upsert({
    where: { id: 3 },
    update: { descripcion: 'Mesa' },
    create: { descripcion: 'Mesa' },
  });

  // 2. Estados
  const estadoDisponible = await prisma.estado.upsert({
    where: { id: 1 },
    update: { descripcion: 'Disponible' },
    create: { descripcion: 'Disponible' },
  });

  await prisma.estado.upsert({
    where: { id: 2 },
    update: { descripcion: 'Reservado' },
    create: { descripcion: 'Reservado' },
  });

  await prisma.estado.upsert({
    where: { id: 3 },
    update: { descripcion: 'Vendido' },
    create: { descripcion: 'Vendido' },
  });

  // 3. Empresa
  const empresa = await prisma.empresa.upsert({
    where: { id: 1 },
    update: { nombre: 'Eventos S.A.' },
    create: { nombre: 'Eventos S.A.' },
  });

  // 4. Evento
  const evento = await prisma.evento.upsert({
    where: { id: 1 },
    update: {
      nombre: 'Concierto de Rock',
      fechaEvento: new Date('2025-12-31T20:00:00Z'),
      mapaSvgPath: 'uploads/mapas/demo.svg',
    },
    create: {
      empresaId: empresa.id,
      nombre: 'Concierto de Rock',
      fechaEvento: new Date('2025-12-31T20:00:00Z'),
      mapaSvgPath: 'uploads/mapas/demo.svg',
    },
  });

  // 5. Zonas (reemplazan a Localidades)
  const zonaVIP = await prisma.zona.upsert({
    where: { id: 1 },
    update: { 
      eventoId: evento.id,
      precioBase: 150.00,
      colorHex: '#FFD700',
      capacidad: 200
    },
    create: {
      eventoId: evento.id,
      precioBase: 150.00,
      colorHex: '#FFD700',
      capacidad: 200
    },
  });

  const zonaGeneral = await prisma.zona.upsert({
    where: { id: 2 },
    update: { 
      eventoId: evento.id,
      precioBase: 50.00,
      colorHex: '#87CEEB',
      capacidad: 800
    },
    create: {
      eventoId: evento.id,
      precioBase: 50.00,
      colorHex: '#87CEEB',
      capacidad: 800
    },
  });

  // 6. GENERACIÓN MASIVA DE 1.000 SILLAS
  const conteoSillas = await prisma.ubicacion.count({
    where: { eventoId: evento.id }
  });

  if (conteoSillas > 0) {
    console.log(`ℹ️ El evento ya tiene ${conteoSillas} ubicaciones. Saltando generación.`);
  } else {
    console.log('🔨 Generando 1,000 sillas...');

    const ubicaciones = [];
    const FILAS = 25;
    const COLUMNAS = 40;
    const SPACING = 40;

    for (let f = 1; f <= FILAS; f++) {
      for (let c = 1; c <= COLUMNAS; c++) {
        // Primeras 5 filas son VIP, el resto General
        const esVIP = f <= 5;
        const zonaId = esVIP ? zonaVIP.id : zonaGeneral.id;
        
        ubicaciones.push({
          eventoId: evento.id,
          zonaId: zonaId,
          coordenadaX: c * SPACING,
          coordenadaY: f * SPACING,
          tipoId: tipoSilla.id,
          estadoId: estadoDisponible.id,
          etiqueta: `${esVIP ? 'VIP' : 'GEN'}${f.toString().padStart(2, '0')}-${c.toString().padStart(2, '0')}`
        });
      }
    }

    const resultado = await prisma.ubicacion.createMany({
      data: ubicaciones,
      skipDuplicates: true,
    });

    console.log(`✅ ¡Éxito! Se insertaron ${resultado.count} sillas nuevas.`);
  }

  console.log('🚀 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });