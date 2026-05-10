import { BaseResponse } from './base-response.dto';

export class ChatMessageItem {
  rol: string;
  contenido: string;
  fecha: Date;
}

export class ChatHistoryResponse extends BaseResponse {
  mensajes: ChatMessageItem[];
}
