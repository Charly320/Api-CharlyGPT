import { Module } from '@nestjs/common';
import { ChatController } from './controllers/chat.controller';
import { ChatService } from './services/chat.service';
import { ChatRepository } from '../../infrastructure/repositories/chat.repository';
import { OracleModule } from '../../infrastructure/database/oracle/oracle.module';
import { SharedAiModule } from '../shared-ai/shared-ai.module';
import { KnowledgeRetrievalModule } from '../knowledge-retrieval/knowledge-retrieval.module';

@Module({
  imports: [OracleModule, SharedAiModule, KnowledgeRetrievalModule],
  controllers: [ChatController],
  providers: [
    {
      provide: 'IChatService',
      useClass: ChatService,
    },
    {
      provide: 'IChatRepository',
      useClass: ChatRepository,
    },
  ],
  exports: ['IChatService', 'IChatRepository'],
})
export class ChatModule {}
