import { Injectable, Logger } from '@nestjs/common';
import * as oracledb from 'oracledb';
import { OracleService } from '../database/oracle/oracle.service';
import { IChatRepository } from './interfaces/chat-repository.interface';

@Injectable()
export class ChatRepository implements IChatRepository {
  private readonly logger = new Logger(ChatRepository.name);

  constructor(private readonly oracleService: OracleService) {}

  async createChat(usuarioId: number, titulo: string): Promise<any> {
    const sql = `BEGIN CHARLYGPT.PKG_CG_CHAT.PR_CREAR_CHAT(:P_USUA_ID, :P_CHAT_TITULO, :O_CHAT_ID, :O_CODIGO, :O_MENSAJE); END;`;
    
    const binds = {
      P_USUA_ID: { val: usuarioId, type: oracledb.NUMBER, dir: oracledb.BIND_IN },
      P_CHAT_TITULO: { val: titulo, type: oracledb.STRING, dir: oracledb.BIND_IN },
      O_CHAT_ID: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
      O_CODIGO: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
      O_MENSAJE: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 4000 },
    };

    const result = await this.oracleService.execute(sql, binds);
    return result.outBinds;
  }

  async saveMessage(chatId: number, rol: string, mensaje: string): Promise<any> {
    const sql = `BEGIN CHARLYGPT.PKG_CG_CHAT.PR_GUARDAR_MENSAJE(:P_CHAT_ID, :P_CHME_ROL, :P_CHME_MENSAJE, :O_CHME_ID, :O_CODIGO, :O_MENSAJE); END;`;
    
    const binds = {
      P_CHAT_ID: { val: chatId, type: oracledb.NUMBER, dir: oracledb.BIND_IN },
      P_CHME_ROL: { val: rol.toUpperCase(), type: oracledb.STRING, dir: oracledb.BIND_IN },
      P_CHME_MENSAJE: { val: mensaje, type: oracledb.CLOB, dir: oracledb.BIND_IN },
      O_CHME_ID: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
      O_CODIGO: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
      O_MENSAJE: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 4000 },
    };

    const result = await this.oracleService.execute(sql, binds);
    return result.outBinds;
  }

  async deleteChat(chatId: number): Promise<any> {
    const sql = `BEGIN CHARLYGPT.PKG_CG_CHAT.PR_ELIMINAR_CHAT(:P_CHAT_ID, :O_CODIGO, :O_MENSAJE); END;`;
    
    const binds = {
      P_CHAT_ID: { val: chatId, type: oracledb.NUMBER, dir: oracledb.BIND_IN },
      O_CODIGO: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
      O_MENSAJE: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 4000 },
    };

    const result = await this.oracleService.execute(sql, binds);
    return result.outBinds;
  }

  async listChats(usuarioId: number): Promise<any[]> {
    const sql = `SELECT CHAT_ID as "chatId", CHAT_TITULO as "titulo" 
                 FROM CHARLYGPT.CG_CHAT 
                 WHERE USUA_ID = :usuarioId 
                   AND (CHAT_ELIMINADO IS NULL OR CHAT_ELIMINADO <> 'S')
                 ORDER BY CHAT_ID DESC`;
    
    const result = await this.oracleService.execute(sql, { usuarioId });
    const chats = [];
    if (result.rows) {
      for (const row of (result.rows as any[])) {
        chats.push({
          chatId: row.chatId,
          titulo: row.titulo,
          fechaCreacion: new Date(), // Valor por defecto ya que la columna de fecha no es segura
          fechaActualizacion: new Date()
        });
      }
    }
    return chats;
  }

  async getHistory(chatId: number): Promise<any[]> {
    const sql = `SELECT CHME_ROL as "rol", CHME_MENSAJE as "contenido" 
                 FROM CHARLYGPT.CG_CHAT_MENSAJE 
                 WHERE CHAT_ID = :chatId 
                 ORDER BY CHME_ID ASC`;
    
    const result = await this.oracleService.execute(sql, { chatId });
    
    // El driver oracledb con fetchAsString: [CLOB] configurado globalmente devolvería strings.
    // Si no, habría que procesar el stream. Por simplicidad y robustez, asumimos que manejamos strings o streams.
    // En NestJS + oracledb v6+, se puede configurar para obtener strings.
    
    const messages = [];
    if (result.rows) {
      for (const row of (result.rows as any[])) {
        let content = row.contenido;
        // Si es un Lob (v5) o Stream (v6)
        if (content && typeof content.getData === 'function') {
          content = await content.getData();
        }
        messages.push({
          rol: row.rol,
          contenido: content,
          fecha: row.fecha || new Date()
        });
      }
    }
    
    return messages;
  }

  async actualizarChat(chatId: number): Promise<void> {
    const sql = `BEGIN CHARLYGPT.PKG_CG_CHAT.PR_ACTUALIZAR_CHAT(:P_CHAT_ID); END;`;
    await this.oracleService.execute(sql, { P_CHAT_ID: chatId });
  }
}
