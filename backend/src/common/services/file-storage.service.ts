import { Injectable, InternalServerErrorException } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import { pipeline } from 'stream/promises';
import { createWriteStream } from 'fs';

@Injectable()
export class FileStorageService {
  async saveStream(fileStream: any, destinationPath: string): Promise<void> {
    try {
      const fullPath = path.join(process.cwd(), destinationPath);
      // Asegurar que la carpeta existe
      await fs.mkdir(path.dirname(fullPath), { recursive: true });
      // Guardar usando pipeline para eficiencia de memoria
      await pipeline(fileStream, createWriteStream(fullPath));
    } catch (error) {
      throw new InternalServerErrorException('Error al escribir en disco');
    }
  }

  async writeFile(content: string | Buffer, destinationPath: string): Promise<void> {
    const fullPath = path.join(process.cwd(), destinationPath);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, content);
  }
}