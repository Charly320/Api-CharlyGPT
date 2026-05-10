import { Controller, Post, Get, Delete, Body, Param, ParseIntPipe, Inject } from '@nestjs/common';
import type { IChatService } from '../services/interfaces/chat-service.interface';
import { CreateChatRequest } from '../dto/request/create-chat.request';
import { SendMessageRequest } from '../dto/request/send-message.request';
import { CreateChatResponse } from '../dto/response/create-chat.response';
import { SendMessageResponse } from '../dto/response/send-message.response';
import { ChatListResponse } from '../dto/response/chat-list.response';
import { ChatHistoryResponse } from '../dto/response/chat-history.response';
import { BaseResponse } from '../dto/response/base-response.dto';

@Controller('api/chat')
export class ChatController {
  constructor(
    @Inject('IChatService')
    private readonly chatService: IChatService,
  ) {}

  @Post('create')
  async createChat(@Body() request: CreateChatRequest): Promise<CreateChatResponse> {
    return this.chatService.createChat(request);
  }

  @Post('send-message')
  async sendMessage(@Body() request: SendMessageRequest): Promise<SendMessageResponse> {
    return this.chatService.sendMessage(request);
  }

  @Get('list/:usuarioId')
  async listChats(@Param('usuarioId', ParseIntPipe) usuarioId: number): Promise<ChatListResponse> {
    return this.chatService.listChats(usuarioId);
  }

  @Get('history/:chatId')
  async getHistory(@Param('chatId', ParseIntPipe) chatId: number): Promise<ChatHistoryResponse> {
    return this.chatService.getHistory(chatId);
  }

  @Delete(':chatId')
  async deleteChat(@Param('chatId', ParseIntPipe) chatId: number): Promise<BaseResponse> {
    return this.chatService.deleteChat(chatId);
  }
}
