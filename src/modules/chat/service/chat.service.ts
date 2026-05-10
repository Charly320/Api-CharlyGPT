import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom, catchError } from 'rxjs';
import { ChatRequestDto } from '../dto/chat-request.dto';
import { ChatResponseDto } from '../dto/chat-response.dto';
import { SYSTEM_PROMPT } from '../../../config/prompts/system-prompt';
import {
  OllamaGenerateRequest,
  OllamaGenerateResponse,
} from '../../../common/models/ollama.model';

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);
  private readonly ollamaUrl: string;
  private readonly model: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.ollamaUrl = this.configService.get<string>(
      'OLLAMA_BASE_URL',
      'http://localhost:11434',
    );
    this.model = this.configService.get<string>('OLLAMA_MODEL', 'mistral');
  }

  async generateResponse(
    chatRequest: ChatRequestDto,
  ): Promise<ChatResponseDto> {
    const { question } = chatRequest;

    const finalPrompt = `
${SYSTEM_PROMPT}
Usuario:
${question}
CharlyGpt:
`;

    const payload: OllamaGenerateRequest = {
      model: this.model,
      prompt: finalPrompt,
      stream: false,
    };

    try {
      const response = await firstValueFrom(
        this.httpService
          .post<OllamaGenerateResponse>(
            `${this.ollamaUrl}/api/generate`,
            payload,
          )
          .pipe(
            catchError((error) => {
              this.logger.error('Error al contactar con Ollama', error);
              throw new HttpException(
                'Error al comunicarse con el servicio de IA local',
                HttpStatus.INTERNAL_SERVER_ERROR,
              );
            }),
          ),
      );

      // Futura integración RAG: Aquí se podría procesar la respuesta para extraer metadatos
      // o guardarla en una base de datos vectorial para contexto posterior.

      return {
        answer: response.data.response,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;

      this.logger.error('Error inesperado en ChatService', error);
      throw new HttpException(
        'Error interno al procesar la solicitud de chat',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
