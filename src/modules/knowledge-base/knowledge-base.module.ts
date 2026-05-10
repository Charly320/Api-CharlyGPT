import { Module } from '@nestjs/common';
import { KnowledgeBaseController } from './controller/knowledge-base.controller';
import { KnowledgeBaseService } from './service/knowledge-base.service';
import { DocumentRepository } from './repository/document.repository';
import { FilesystemService } from './filesystem/filesystem.service';
import { PdfParserService } from './parser/pdf-parser.service';
import { SharedAiModule } from '../shared-ai/shared-ai.module';
import { OracleModule } from '../../infrastructure/database/oracle/oracle.module';

@Module({
  imports: [SharedAiModule, OracleModule],
  controllers: [KnowledgeBaseController],
  providers: [
    KnowledgeBaseService,
    FilesystemService,
    PdfParserService,
    {
      provide: 'IDocumentRepository',
      useClass: DocumentRepository,
    },
  ],
  exports: [KnowledgeBaseService],
})
export class KnowledgeBaseModule {}
