import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { NestjsChatController } from './controller/nestjs-chat.controller';
import { NestjsChatService } from './service/nestjs-chat.service';
import { SharedAiModule } from '../shared-ai/shared-ai.module';

@Module({
  imports: [ConfigModule, SharedAiModule],
  controllers: [NestjsChatController],
  providers: [NestjsChatService],
})
export class NestjsChatModule {}
