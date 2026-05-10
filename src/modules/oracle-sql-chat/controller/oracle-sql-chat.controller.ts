import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { OracleSqlChatService } from '../service/oracle-sql-chat.service';
import { OracleSqlChatRequestDto } from '../dto/oracle-sql-chat-request.dto';
import { OracleSqlChatResponseDto } from '../dto/oracle-sql-chat-response.dto';

@Controller('chat/oracle-sql')
export class OracleSqlChatController {
  constructor(private readonly oracleSqlChatService: OracleSqlChatService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async chat(
    @Body() chatRequest: OracleSqlChatRequestDto,
  ): Promise<OracleSqlChatResponseDto> {
    return this.oracleSqlChatService.generateResponse(chatRequest);
  }
}
