import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OracleSqlChatRequestDto } from '../dto/oracle-sql-chat-request.dto';
import { OracleSqlChatResponseDto } from '../dto/oracle-sql-chat-response.dto';
import { OracleSqlPromptBuilder } from '../prompts/oracle-sql-prompt-builder';
import { OllamaClientService } from '../../shared-ai/service/ollama-client.service';
import { parseAiResponseBlocks } from '../../shared-ai/ai-response-parser';

@Injectable()
export class OracleSqlChatService {
  constructor(
    private readonly ollamaClient: OllamaClientService,
    private readonly configService: ConfigService,
  ) {}

  async generateResponse(
    chatRequest: OracleSqlChatRequestDto,
  ): Promise<OracleSqlChatResponseDto> {
    const { question } = chatRequest;

    const prompt = OracleSqlPromptBuilder.build(question);
    const model =
      this.configService.get<string>('OLLAMA_MODEL_ORACLE_SQL') ??
      this.configService.get<string>('OLLAMA_MODEL', 'mistral');

    const answer = await this.ollamaClient.generate(prompt, model);
    const blocks = parseAiResponseBlocks(answer);

    return {
      answer,
      blocks,
    };
  }
}
