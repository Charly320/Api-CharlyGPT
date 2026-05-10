import { 
  Controller, 
  Post, 
  Get, 
  Param, 
  Body, 
  UseInterceptors, 
  UploadedFile, 
  ParseIntPipe,
  HttpException,
  HttpStatus,
  Logger
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { KnowledgeBaseService } from '../service/knowledge-base.service';

@Controller('api/knowledge-base')
export class KnowledgeBaseController {
  private readonly logger = new Logger(KnowledgeBaseController.name);

  constructor(private readonly knowledgeBaseService: KnowledgeBaseService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file', {
    limits: {
      fileSize: 20 * 1024 * 1024, // 20MB
    },
    fileFilter: (req, file, callback) => {
      if (!file.originalname.match(/\.(pdf)$/)) {
        return callback(
          new HttpException('Solo se permiten archivos PDF', HttpStatus.BAD_REQUEST),
          false,
        );
      }
      callback(null, true);
    },
  }))
  async uploadDocument(
    @UploadedFile() file: Express.Multer.File,
    @Body('usuarioId') usuarioId: string
  ) {
    if (!file) {
      throw new HttpException('No se ha proporcionado ningún archivo', HttpStatus.BAD_REQUEST);
    }
    
    const idUsuario = usuarioId ? parseInt(usuarioId, 10) : 1; // Default 1
    
    return this.knowledgeBaseService.uploadAndAnalyze(file, idUsuario);
  }

  @Get('documents/:usuarioId')
  async listDocuments(@Param('usuarioId', ParseIntPipe) usuarioId: number) {
    return this.knowledgeBaseService.listDocuments(usuarioId);
  }

  @Get('document/:id')
  async getDocumentDetail(@Param('id', ParseIntPipe) id: number) {
    return this.knowledgeBaseService.getDocumentDetail(id);
  }

  @Post('ask')
  async askQuestion(
    @Body('documentId', ParseIntPipe) documentId: number,
    @Body('question') question: string
  ) {
    if (!question) {
      throw new HttpException('La pregunta es obligatoria', HttpStatus.BAD_REQUEST);
    }
    
    const respuesta = await this.knowledgeBaseService.askAboutDocument(documentId, question);
    return { respuesta };
  }
}
