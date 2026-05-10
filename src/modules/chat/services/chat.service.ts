import { Injectable, Logger, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { IChatService } from './interfaces/chat-service.interface';
import type { IChatRepository } from '../../../infrastructure/repositories/interfaces/chat-repository.interface';
import { OllamaClientService } from '../../shared-ai/service/ollama-client.service';
import { CreateChatRequest } from '../dto/request/create-chat.request';
import { CreateChatResponse } from '../dto/response/create-chat.response';
import { SendMessageRequest } from '../dto/request/send-message.request';
import { SendMessageResponse } from '../dto/response/send-message.response';
import { ChatListResponse } from '../dto/response/chat-list.response';
import { ChatHistoryResponse } from '../dto/response/chat-history.response';
import { BaseResponse } from '../dto/response/base-response.dto';
import { SYSTEM_PROMPT } from '../../../config/prompts/system-prompt';
import { KnowledgeRetrievalService } from '../../knowledge-retrieval/service/knowledge-retrieval.service';

@Injectable()
export class ChatService implements IChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(
    @Inject('IChatRepository')
    private readonly chatRepository: IChatRepository,
    private readonly ollamaClient: OllamaClientService,
    private readonly configService: ConfigService,
    private readonly knowledgeRetrievalService: KnowledgeRetrievalService,
  ) {}

  async createChat(request: CreateChatRequest): Promise<CreateChatResponse> {
    try {
      const result = await this.chatRepository.createChat(request.usuarioId, request.titulo);
      return {
        codigo: result.O_CODIGO,
        mensaje: result.O_MENSAJE,
        chatId: result.O_CHAT_ID,
      };
    } catch (error) {
      this.logger.error('Error creating chat', error);
      return { codigo: 1, mensaje: 'Error interno al crear el chat' };
    }
  }

  async sendMessage(request: SendMessageRequest): Promise<SendMessageResponse> {
    try {
      // 1. Guardar mensaje USER
      const userMsgResult = await this.chatRepository.saveMessage(request.chatId, 'USER', request.mensaje);
      if (userMsgResult.O_CODIGO !== 0) {
        return { codigo: userMsgResult.O_CODIGO, mensaje: userMsgResult.O_MENSAJE };
      }

      // 2. Recuperar historial para contexto
      const history = await this.chatRepository.getHistory(request.chatId);

      let conversationContext = '';
      history.forEach((h) => {
        const roleLabel = h.rol.toUpperCase() === 'USER' ? 'Usuario' : 'CharlyGpt';
        conversationContext += `${roleLabel}:\n${h.contenido}\n\n`;
      });

      // 3. Recuperar fuentes documentales
      const prepared = await this.knowledgeRetrievalService.preparePrompt(
        request.mensaje,
        request.usuarioId,
        conversationContext,
      );
      const sources = prepared.sources;
      if (!sources.length) {
        const noSourcesAnswer = this.knowledgeRetrievalService.getNoSourcesAnswer();
        const assistantMsgResult = await this.chatRepository.saveMessage(request.chatId, 'ASSISTANT', noSourcesAnswer);

        return {
          codigo: assistantMsgResult.O_CODIGO,
          mensaje: assistantMsgResult.O_MENSAJE,
          respuesta: noSourcesAnswer,
          fuentes: [],
        };
      }

      const finalPrompt = `
${SYSTEM_PROMPT}
${prepared.prompt}

CharlyGpt:
`;

      // 4. Llamar Ollama
      const model = this.configService.get<string>('OLLAMA_MODEL', 'mistral');
      const aiResponse = await this.ollamaClient.generate(finalPrompt, model);
      const responseWithSources = this.knowledgeRetrievalService.appendSourcesToAnswer(aiResponse, sources);

      // 5. Guardar respuesta ASSISTANT
      const assistantMsgResult = await this.chatRepository.saveMessage(request.chatId, 'ASSISTANT', responseWithSources);

      return {
        codigo: assistantMsgResult.O_CODIGO,
        mensaje: assistantMsgResult.O_MENSAJE,
        respuesta: responseWithSources,
        fuentes: sources,
      };
    } catch (error) {
      this.logger.error('Error sending message', error);
      return { codigo: 1, mensaje: 'Error interno al procesar el mensaje' };
    }
  }

  async listChats(usuarioId: number): Promise<ChatListResponse> {
    try {
      const chats = await this.chatRepository.listChats(usuarioId);
      return {
        codigo: 0,
        mensaje: 'OK',
        chats: chats,
      };
    } catch (error) {
      this.logger.error('Error listing chats', error);
      return { codigo: 1, mensaje: 'Error al listar chats', chats: [] };
    }
  }

  async getHistory(chatId: number): Promise<ChatHistoryResponse> {
    try {
      const history = await this.chatRepository.getHistory(chatId);
      return {
        codigo: 0,
        mensaje: 'OK',
        mensajes: history,
      };
    } catch (error) {
      this.logger.error('Error getting history', error);
      return { codigo: 1, mensaje: 'Error al obtener historial', mensajes: [] };
    }
  }

  async deleteChat(chatId: number): Promise<BaseResponse> {
    try {
      const result = await this.chatRepository.deleteChat(chatId);
      return {
        codigo: result.O_CODIGO,
        mensaje: result.O_MENSAJE,
      };
    } catch (error) {
      this.logger.error('Error deleting chat', error);
      return { codigo: 1, mensaje: 'Error al eliminar el chat' };
    }
  }
}
