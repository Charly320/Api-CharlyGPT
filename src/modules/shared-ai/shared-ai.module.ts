import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { OllamaClientService } from './service/ollama-client.service';

@Module({
  imports: [HttpModule, ConfigModule],
  providers: [OllamaClientService],
  exports: [OllamaClientService],
})
export class SharedAiModule {}
