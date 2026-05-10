import { BaseResponse } from './base-response.dto';

export class ChatListItem {
  chatId: number;
  titulo: string;
  fechaCreacion: Date;
  fechaActualizacion: Date;
}

export class ChatListResponse extends BaseResponse {
  chats: ChatListItem[];
}
