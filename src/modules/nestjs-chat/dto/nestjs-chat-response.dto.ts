import { AiResponseBlock } from '../../shared-ai/types/ai-response-block';

export class NestjsChatResponseDto {
  answer: string;
  blocks?: AiResponseBlock[];
}
