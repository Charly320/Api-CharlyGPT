import { AiResponseBlock } from '../../shared-ai/types/ai-response-block';

export class OracleSqlChatResponseDto {
  answer: string;
  blocks?: AiResponseBlock[];
}
