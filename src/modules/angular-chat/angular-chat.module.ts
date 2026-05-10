import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AngularChatController } from './controller/angular-chat.controller';
import { AngularChatService } from './service/angular-chat.service';
import { SharedAiModule } from '../shared-ai/shared-ai.module';

@Module({
  imports: [ConfigModule, SharedAiModule],
  controllers: [AngularChatController],
  providers: [AngularChatService],
})
export class AngularChatModule {}
