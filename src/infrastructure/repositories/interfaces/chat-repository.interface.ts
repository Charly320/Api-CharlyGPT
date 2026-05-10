export interface IChatRepository {
  createChat(usuarioId: number, titulo: string): Promise<any>;
  saveMessage(chatId: number, rol: string, mensaje: string): Promise<any>;
  deleteChat(chatId: number): Promise<any>;
  listChats(usuarioId: number): Promise<any[]>;
  getHistory(chatId: number): Promise<any[]>;
  actualizarChat(chatId: number): Promise<void>;
}
