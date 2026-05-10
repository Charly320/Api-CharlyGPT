import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AngularChatRequestDto } from '../dto/angular-chat-request.dto';
import { AngularChatResponseDto } from '../dto/angular-chat-response.dto';
import { AngularPromptBuilder } from '../prompts/angular-prompt-builder';
import { OllamaClientService } from '../../shared-ai/service/ollama-client.service';
import { parseAiResponseBlocks } from '../../shared-ai/ai-response-parser';

@Injectable()
export class AngularChatService {
  constructor(
    private readonly ollamaClient: OllamaClientService,
    private readonly configService: ConfigService,
  ) {}

  async generateResponse(
    chatRequest: AngularChatRequestDto,
  ): Promise<AngularChatResponseDto> {
    const { question } = chatRequest;

    const prompt = AngularPromptBuilder.build(question);
    const model =
      this.configService.get<string>('OLLAMA_MODEL_ANGULAR') ??
      this.configService.get<string>('OLLAMA_MODEL', 'mistral');

    const answer = await this.ollamaClient.generate(prompt, model);
    const blocks = parseAiResponseBlocks(answer);

    return {
      answer,
      blocks,
    };
  }
}
