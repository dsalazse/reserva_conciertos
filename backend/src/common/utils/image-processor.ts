
export async function processImage(inputPath: string, outputPath: string) {
  const isLegacy = process.env.PRISMA_CLI_QUERY_ENGINE_TYPE === 'library';

  if (isLegacy) {
    console.log('🐢 CPU Antigua: Usando JIMP (JS Puro)');
    // Importación dinámica para evitar que Node intente cargar Sharp si no existe
    const Jimp = require('jimp');
    const image = await Jimp.read(inputPath);
    await image
      .resize(1200, 1200) // Cambié Jimp.AUTO por 1200 por si Jimp tiene problemas de tipos, o puedes dejarlo como estaba
      .quality(80)
      .writeAsync(outputPath);
  } else {
    console.log('🚀 CPU Moderna: Usando Sharp (Nativo)');
    const sharp = require('sharp');
    await sharp(inputPath)
      .resize(1200)
      .toFile(outputPath);
  }
}