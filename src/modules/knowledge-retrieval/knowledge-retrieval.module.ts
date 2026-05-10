import { Module } from '@nestjs/common';
import { OracleModule } from '../../infrastructure/database/oracle/oracle.module';
import { SharedAiModule } from '../shared-ai/shared-ai.module';
import { KnowledgeRetrievalController } from './controller/knowledge-retrieval.controller';
import { KnowledgeRetrievalService } from './service/knowledge-retrieval.service';
import { KnowledgeRetrievalRepository } from './repository/knowledge-retrieval.repository';
import { QueryIntentService } from './service/query-intent.service';

@Module({
  imports: [OracleModule, SharedAiModule],
  controllers: [KnowledgeRetrievalController],
  providers: [
    KnowledgeRetrievalService,
    QueryIntentService,
    {
      provide: 'IKnowledgeRetrievalRepository',
      useClass: KnowledgeRetrievalRepository,
    },
  ],
  exports: [KnowledgeRetrievalService],
})
export class KnowledgeRetrievalModule {}
