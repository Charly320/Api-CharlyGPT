import { Module } from '@nestjs/common';
import { DocumentAnalyzerController } from './controller/document-analyzer.controller';
import { DocumentAnalyzerService } from './service/document-analyzer.service';
import { SharedAiModule } from '../shared-ai/shared-ai.module';
import { ConfigModule } from '@nestjs/config';
import { ChatModule } from '../chat/chat.module';

@Module({
  imports: [
    SharedAiModule,
    ConfigModule,
    ChatModule,
  ],
  controllers: [DocumentAnalyzerController],
  providers: [DocumentAnalyzerService],
  exports: [DocumentAnalyzerService],
})
export class DocumentAnalyzerModule {}
