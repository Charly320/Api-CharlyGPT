import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestjsChatRequestDto } from '../dto/nestjs-chat-request.dto';
import { NestjsChatResponseDto } from '../dto/nestjs-chat-response.dto';
import { NestjsPromptBuilder } from '../prompts/nestjs-prompt-builder';
import { OllamaClientService } from '../../shared-ai/service/ollama-client.service';
import { parseAiResponseBlocks } from '../../shared-ai/ai-response-parser';

@Injectable()
export class NestjsChatService {
  constructor(
    private readonly ollamaClient: OllamaClientService,
    private readonly configService: ConfigService,
  ) {}

  async generateResponse(
    chatRequest: NestjsChatRequestDto,
  ): Promise<NestjsChatResponseDto> {
    const { question } = chatRequest;

    const prompt = NestjsPromptBuilder.build(question);
    const model =
      this.configService.get<string>('OLLAMA_MODEL_NESTJS') ??
      this.configService.get<string>('OLLAMA_MODEL', 'mistral');

    const answer = await this.ollamaClient.generate(prompt, model);
    const blocks = parseAiResponseBlocks(answer);

    return {
      answer,
      blocks,
    };
  }
}
