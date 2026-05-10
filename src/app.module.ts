import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ApiKeyGuard } from './common/guards/api-key.guard';
import { GeneralChatModule } from './modules/general-chat/general-chat.module';
import { OracleSqlChatModule } from './modules/oracle-sql-chat/oracle-sql-chat.module';
import { AngularChatModule } from './modules/angular-chat/angular-chat.module';
import { NestjsChatModule } from './modules/nestjs-chat/nestjs-chat.module';
import { ChatModule } from './modules/chat/chat.module';
import { OracleModule } from './infrastructure/database/oracle/oracle.module';
import { DocumentAnalyzerModule } from './modules/document-analyzer/document-analyzer.module';
import { KnowledgeBaseModule } from './modules/knowledge-base/knowledge-base.module';
import { KnowledgeRetrievalModule } from './modules/knowledge-retrieval/knowledge-retrieval.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    GeneralChatModule,
    OracleSqlChatModule,
    AngularChatModule,
    NestjsChatModule,
    ChatModule,
    OracleModule,
    DocumentAnalyzerModule,
    KnowledgeBaseModule,
    KnowledgeRetrievalModule,
  ],
  controllers: [AppController],
  providers: [AppService, ApiKeyGuard],
})
export class AppModule {}
