import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class FilesystemService {
  private readonly logger = new Logger(FilesystemService.name);
  private readonly baseStoragePath: string;

  constructor(private readonly configService: ConfigService) {
    this.baseStoragePath = this.configService.get<string>(
      'DOCUMENT_STORAGE_PATH',
      'C:\\Proyectos\\DocumentosRAG',
    );
    this.ensureDirectoryExists(this.baseStoragePath);
  }

  async saveFile(file: Express.Multer.File): Promise<{ nombreArchivo: string; ruta: string; ext: string }> {
    const now = new Date();
    const year = now.getFullYear().toString();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    
    const relativePath = path.join(year, month);
    const fullDirectoryPath = path.join(this.baseStoragePath, relativePath);
    
    this.ensureDirectoryExists(fullDirectoryPath);

    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueFileName = `${uuidv4()}${ext}`;
    const fullPath = path.join(fullDirectoryPath, uniqueFileName);

    await fs.promises.writeFile(fullPath, file.buffer);
    
    this.logger.log(`Archivo guardado: ${fullPath}`);

    return {
      nombreArchivo: uniqueFileName,
      ruta: relativePath,
      ext: ext.replace('.', ''),
    };
  }

  private ensureDirectoryExists(dir: string) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      this.logger.log(`Directorio creado: ${dir}`);
    }
  }

  async getFileBuffer(relativePath: string, fileName: string): Promise<Buffer> {
    const fullPath = path.join(this.baseStoragePath, relativePath, fileName);
    return fs.promises.readFile(fullPath);
  }
}
