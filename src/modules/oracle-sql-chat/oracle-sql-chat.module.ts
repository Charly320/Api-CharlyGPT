import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { OracleSqlChatController } from './controller/oracle-sql-chat.controller';
import { OracleSqlChatService } from './service/oracle-sql-chat.service';
import { SharedAiModule } from '../shared-ai/shared-ai.module';

@Module({
  imports: [ConfigModule, SharedAiModule],
  controllers: [OracleSqlChatController],
  providers: [OracleSqlChatService],
})
export class OracleSqlChatModule {}
