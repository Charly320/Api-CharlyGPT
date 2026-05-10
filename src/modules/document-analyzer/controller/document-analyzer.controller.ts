import { 
  Controller, 
  Post, 
  UseInterceptors, 
  UploadedFile, 
  HttpException, 
  HttpStatus,
  Logger,
  Body
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocumentAnalyzerService } from '../service/document-analyzer.service';

@Controller('api/documents')
export class DocumentAnalyzerController {
  private readonly logger = new Logger(DocumentAnalyzerController.name);

  constructor(private readonly documentAnalyzerService: DocumentAnalyzerService) {}

  @Post('analyze')
  @UseInterceptors(FileInterceptor('file', {
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB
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
  async analyzeDocument(
    @UploadedFile() file: Express.Multer.File,
    @Body('question') question?: string,
    @Body('chatId') chatId?: string
  ) {
    if (!file) {
      throw new HttpException('No se ha proporcionado ningún archivo', HttpStatus.BAD_REQUEST);
    }

    const idChat = chatId ? parseInt(chatId, 10) : undefined;

    this.logger.log(`Petición recibida para analizar: ${file.originalname}. ChatId: ${idChat}. Question: ${question || 'N/A'}`);
    
    const analysis = await this.documentAnalyzerService.analyzePdf(file, question, idChat);
    
    return {
      codigo: 0,
      mensaje: 'OK',
      respuesta: analysis,
      fileName: file.originalname
    };
  }
}
