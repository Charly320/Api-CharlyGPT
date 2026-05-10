import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AngularChatService } from '../service/angular-chat.service';
import { AngularChatRequestDto } from '../dto/angular-chat-request.dto';
import { AngularChatResponseDto } from '../dto/angular-chat-response.dto';

@Controller('chat/angular')
export class AngularChatController {
  constructor(private readonly angularChatService: AngularChatService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async chat(
    @Body() chatRequest: AngularChatRequestDto,
  ): Promise<AngularChatResponseDto> {
    return this.angularChatService.generateResponse(chatRequest);
  }
}
