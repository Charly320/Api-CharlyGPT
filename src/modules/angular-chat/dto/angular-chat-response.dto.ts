import { AiResponseBlock } from '../../shared-ai/types/ai-response-block';

export class AngularChatResponseDto {
  answer: string;
  blocks?: AiResponseBlock[];
}
