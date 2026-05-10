import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { GeneralChatService } from '../service/general-chat.service';
import { GeneralChatRequestDto } from '../dto/general-chat-request.dto';
import { GeneralChatResponseDto } from '../dto/general-chat-response.dto';

@Controller('chat')
export class GeneralChatController {
  constructor(private readonly generalChatService: GeneralChatService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async chat(
    @Body() chatRequest: GeneralChatRequestDto,
  ): Promise<GeneralChatResponseDto> {
    return this.generalChatService.generateResponse(chatRequest);
  }
}
