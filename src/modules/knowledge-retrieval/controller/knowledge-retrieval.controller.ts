import { Controller, Post, Body, HttpException, HttpStatus } from '@nestjs/common';
import { KnowledgeRetrievalService } from '../service/knowledge-retrieval.service';
import { AskKnowledgeRequest } from '../dto/request/ask-knowledge.request';
import { AskKnowledgeResponse } from '../dto/response/ask-knowledge.response';

@Controller('api/knowledge-retrieval')
export class KnowledgeRetrievalController {
  constructor(private readonly knowledgeRetrievalService: KnowledgeRetrievalService) {}

  @Post('ask')
  async ask(@Body() request: AskKnowledgeRequest): Promise<AskKnowledgeResponse> {
    if (!request.question || !request.question.trim()) {
      throw new HttpException('La pregunta es obligatoria', HttpStatus.BAD_REQUEST);
    }

    return this.knowledgeRetrievalService.ask(request.question.trim(), request.usuarioId);
  }
}
