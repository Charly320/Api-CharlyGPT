import { KnowledgeSourceDto } from '../../interfaces/knowledge-source.interface';

export class AskKnowledgeResponse {
  answer: string;
  sources: KnowledgeSourceDto[];
}
