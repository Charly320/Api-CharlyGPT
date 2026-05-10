import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom, catchError } from 'rxjs';
import {
  OllamaGenerateRequest,
  OllamaGenerateResponse,
} from '../../../common/models/ollama.model';

@Injectable()
export class OllamaClientService {
  private readonly logger = new Logger(OllamaClientService.name);
  private readonly ollamaUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.ollamaUrl = this.configService.get<string>(
      'OLLAMA_BASE_URL',
      'http://localhost:11434',
    );
  }

  async generate(prompt: string, model: string): Promise<string> {
    const payload: OllamaGenerateRequest = {
      model,
      prompt,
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

      return response.data.response;
    } catch (error) {
      if (error instanceof HttpException) throw error;

      this.logger.error('Error inesperado en OllamaClientService', error);
      throw new HttpException(
        'Error interno al procesar la solicitud de IA',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
