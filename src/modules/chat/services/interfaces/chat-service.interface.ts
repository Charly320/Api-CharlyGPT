import { CreateChatRequest } from '../../dto/request/create-chat.request';
import { CreateChatResponse } from '../../dto/response/create-chat.response';
import { SendMessageRequest } from '../../dto/request/send-message.request';
import { SendMessageResponse } from '../../dto/response/send-message.response';
import { ChatListResponse } from '../../dto/response/chat-list.response';
import { ChatHistoryResponse } from '../../dto/response/chat-history.response';
import { BaseResponse } from '../../dto/response/base-response.dto';

export interface IChatService {
  createChat(request: CreateChatRequest): Promise<CreateChatResponse>;
  sendMessage(request: SendMessageRequest): Promise<SendMessageResponse>;
  listChats(usuarioId: number): Promise<ChatListResponse>;
  getHistory(chatId: number): Promise<ChatHistoryResponse>;
  deleteChat(chatId: number): Promise<BaseResponse>;
}
