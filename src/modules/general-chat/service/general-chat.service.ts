import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GeneralChatRequestDto } from '../dto/general-chat-request.dto';
import { GeneralChatResponseDto } from '../dto/general-chat-response.dto';
import { GeneralPromptBuilder } from '../prompts/general-prompt-builder';
import { OllamaClientService } from '../../shared-ai/service/ollama-client.service';
import { parseAiResponseBlocks } from '../../shared-ai/ai-response-parser';

@Injectable()
export class GeneralChatService {
  constructor(
    private readonly ollamaClient: OllamaClientService,
    private readonly configService: ConfigService,
  ) {}

  async generateResponse(
    chatRequest: GeneralChatRequestDto,
  ): Promise<GeneralChatResponseDto> {
    const { question } = chatRequest;

    const prompt = GeneralPromptBuilder.build(question);
    const model =
      this.configService.get<string>('OLLAMA_MODEL_GENERAL') ??
      this.configService.get<string>('OLLAMA_MODEL', 'mistral');

    const answer = await this.ollamaClient.generate(prompt, model);
    const blocks = parseAiResponseBlocks(answer);

    return {
      answer,
      blocks,
    };
  }
}
