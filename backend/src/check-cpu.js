const os = require('os');
const fs = require('fs');
const path = require('path');

function checkCpuCompatibility() {
  const cpus = os.cpus();
  const model = cpus[0] ? cpus[0].model : "Desconocido";
  let hasSSE42 = false;

  try {
    if (os.platform() === 'linux') {
      const cpuinfo = fs.readFileSync('/proc/cpuinfo', 'utf8');
      hasSSE42 = cpuinfo.includes('sse4_2') || cpuinfo.includes('sse4.2');
    } else {
      // En Windows/Mac, el Phenom II es el principal sospechoso sin SSE4.2
      hasSSE42 = !model.includes('Phenom(tm) II') && !model.includes('Athlon');
    }
  } catch (e) {
    hasSSE42 = false;
  }

  console.log(`\n--- [Análisis de Hardware] ---`);
  console.log(`CPU: ${model}`);
  console.log(`Soporte SSE4.2: ${hasSSE42 ? 'SÍ' : 'NO'}`);

  return !hasSSE42;
}

function updatePrismaSchema(isLegacy) {
    const templatePath = path.join(__dirname, '..', 'prisma', 'schema.prisma.template');
    const outputPath = path.join(__dirname, '..', 'prisma', 'schema.prisma');

    if (!fs.existsSync(templatePath)) {
        console.error(`❌ Error: No se encontró la plantilla en ${templatePath}`);
        return;
    }

    let template = fs.readFileSync(templatePath, 'utf8');

    if (isLegacy) {
        // MODO COMPATIBILIDAD (Single Schema, Library Engine)
        template = template
            .replace('{{ENGINE_TYPE}}', 'engineType = "library"')
            .replace('{{PREVIEW_FEATURES}}', '') // Phenom suele ir mejor con menos features experimentales
            .replace('{{DATASOURCE_SCHEMAS}}', '')
            .replace(/{{MODEL_SCHEMA}}/g, '');

        console.log("✅ Configurado: Modo ALTA COMPATIBILIDAD (Phenom II).");
    } else {
        // MODO MODERNO (Multi-schema, Binary Engine)
        template = template
            .replace('{{ENGINE_TYPE}}', 'engineType = "binary"')
            .replace('{{PREVIEW_FEATURES}}', '"multiSchema"')
            .replace('{{DATASOURCE_SCHEMAS}}', 'schemas = ["reserva"]')
            .replace(/{{MODEL_SCHEMA}}/g, '@@schema("reserva")');

        console.log("🚀 Configurado: Modo ALTO RENDIMIENTO (Modern CPU).");
    }

    // Limpiar líneas vacías excesivas que dejan los placeholders vacíos
    const cleanSchema = template.split('\n').filter(line => line.trim() !== 'schemas  = []').join('\n');

    fs.writeFileSync(outputPath, cleanSchema);
    console.log(`📝 Archivo generado: ${outputPath}`);
}

const isLegacy = checkCpuCompatibility();
updatePrismaSchema(isLegacy);