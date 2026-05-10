import { Injectable, Logger, HttpException, HttpStatus, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OllamaClientService } from '../../shared-ai/service/ollama-client.service';
import { DOCUMENT_ANALYZER_SYSTEM_PROMPT } from '../prompts/document-analyzer-system-prompt';
import type { IChatRepository } from '../../../infrastructure/repositories/interfaces/chat-repository.interface';

@Injectable()
export class DocumentAnalyzerService {
  private readonly logger = new Logger(DocumentAnalyzerService.name);

  constructor(
    private readonly ollamaClient: OllamaClientService,
    private readonly configService: ConfigService,
    @Inject('IChatRepository')
    private readonly chatRepository: IChatRepository,
  ) {}

  async analyzePdf(file: Express.Multer.File, userPrompt?: string, chatId?: number): Promise<string> {
    try {
      this.logger.log(`Iniciando análisis de archivo: ${file.originalname}. ChatId: ${chatId}`);

      // 1. Persistir mensaje USER si hay chatId
      if (chatId) {
        const userMsg = userPrompt ? `[Archivo: ${file.originalname}] ${userPrompt}` : `Analiza el documento: ${file.originalname}`;
        await this.chatRepository.saveMessage(chatId, 'USER', userMsg);
      }

      const dataBuffer = file.buffer;
      
      if (!dataBuffer || dataBuffer.length === 0) {
        throw new HttpException('El archivo recibido está vacío', HttpStatus.BAD_REQUEST);
      }

      const magicString = dataBuffer.slice(0, 5).toString();
      if (!magicString.startsWith('%PDF')) {
        throw new HttpException('El archivo enviado no es un PDF válido', HttpStatus.BAD_REQUEST);
      }

      this.logger.debug(`Buffer PDF válido detectado (${dataBuffer.length} bytes)`);

      // 1. Extraer texto usando pdfjs-dist
      let extractedText = '';
      try {
        // Importación dinámica de pdfjs-dist para entorno nodenext/esm
        // Usamos la versión legacy para compatibilidad con entornos de servidor Node.js
        const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
        
        const loadingTask = pdfjsLib.getDocument({
          data: new Uint8Array(dataBuffer),
          useSystemFonts: true,
          disableFontFace: true
        });

        const pdf = await loadingTask.promise;
        this.logger.debug(`PDF cargado: ${pdf.numPages} páginas`);

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          
          const pageText = textContent.items
            .map((item: any) => item.str)
            .join(' ');
            
          extractedText += pageText + '\n';
        }

      } catch (parseErr) {
        this.logger.error('Error al extraer texto con pdfjs-dist', parseErr);
        throw new HttpException(`Error al procesar el PDF: ${parseErr.message}`, HttpStatus.INTERNAL_SERVER_ERROR);
      }

      if (!extractedText || extractedText.trim().length === 0) {
        throw new HttpException(
          'El PDF no contiene texto extraíble o está vacío.',
          HttpStatus.BAD_REQUEST,
        );
      }

      this.logger.debug(`Texto extraído: ${extractedText.substring(0, 100)}...`);
      this.logger.log(`Total caracteres extraídos: ${extractedText.length}`);

      // 2. Construir Prompt para Ollama
      let promptInstruccion = `Analiza el siguiente documento PDF y explica:
1. De qué trata
2. Tipo documento
3. Resumen ejecutivo
4. Información importante encontrada`;

      if (userPrompt && userPrompt.trim().length > 0) {
        promptInstruccion = `El usuario ha enviado una pregunta específica sobre el documento:
"${userPrompt}"

Por favor, responde a la pregunta del usuario basándote en el contenido del documento. 
Si la pregunta es genérica, realiza un análisis completo (resumen, tipo de documento, etc.).`;
      }

      const finalPrompt = `
${DOCUMENT_ANALYZER_SYSTEM_PROMPT}

${promptInstruccion}

Contenido documento:
---
${extractedText}
---
`;

      // 3. Llamar a Ollama
      const model = this.configService.get<string>('OLLAMA_MODEL', 'mistral');
      this.logger.log(`Enviando a Ollama (modelo: ${model})...`);
      
      const response = await this.ollamaClient.generate(finalPrompt, model);
      
      // 4. Persistir respuesta ASSISTANT si hay chatId
      if (chatId) {
        await this.chatRepository.saveMessage(chatId, 'ASSISTANT', response);
      }
      
      this.logger.log('Análisis completado con éxito');
      return response;

    } catch (error) {
      this.logger.error('Error en DocumentAnalyzerService', error);
      if (error instanceof HttpException) throw error;
      
      throw new HttpException(
        'Error interno al analizar el documento PDF',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
