import { BaseResponse } from './base-response.dto';
import { KnowledgeSourceDto } from '../../../knowledge-retrieval/interfaces/knowledge-source.interface';

export class SendMessageResponse extends BaseResponse {
  respuesta?: string;
  fuentes?: KnowledgeSourceDto[];
}
