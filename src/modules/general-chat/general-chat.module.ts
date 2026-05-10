import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GeneralChatController } from './controller/general-chat.controller';
import { GeneralChatService } from './service/general-chat.service';
import { SharedAiModule } from '../shared-ai/shared-ai.module';

@Module({
  imports: [ConfigModule, SharedAiModule],
  controllers: [GeneralChatController],
  providers: [GeneralChatService],
})
export class GeneralChatModule {}
