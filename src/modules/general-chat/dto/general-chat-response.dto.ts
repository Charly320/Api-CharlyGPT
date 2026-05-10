import { AiResponseBlock } from '../../shared-ai/types/ai-response-block';

export class GeneralChatResponseDto {
  answer: string;
  blocks?: AiResponseBlock[];
}
