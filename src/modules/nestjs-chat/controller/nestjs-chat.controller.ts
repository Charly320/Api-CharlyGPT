import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { NestjsChatService } from '../service/nestjs-chat.service';
import { NestjsChatRequestDto } from '../dto/nestjs-chat-request.dto';
import { NestjsChatResponseDto } from '../dto/nestjs-chat-response.dto';

@Controller('chat/nestjs')
export class NestjsChatController {
  constructor(private readonly nestjsChatService: NestjsChatService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async chat(
    @Body() chatRequest: NestjsChatRequestDto,
  ): Promise<NestjsChatResponseDto> {
    return this.nestjsChatService.generateResponse(chatRequest);
  }
}
