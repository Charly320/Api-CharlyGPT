import { SYSTEM_PROMPT } from './system-prompt';

export interface PromptContext {
  documentFragments?: string[];
  previousMessages?: { role: 'user' | 'assistant'; content: string }[];
}

export class PromptBuilder {
  /**
   * Construye el prompt final combinando el System Prompt, el contexto documental
   * y la pregunta del usuario.
   * 
   * @param userQuestion La pregunta actual del usuario.
   * @param context Contexto opcional que incluye fragmentos de documentos (RAG) e historial.
   * @returns El prompt formateado para el modelo.
   */
  static build(userQuestion: string, context?: PromptContext): string {
    let prompt = `SYSTEM: ${SYSTEM_PROMPT}\n\n`;

    // Integración futura RAG: Aquí se insertarán los fragmentos de documentos recuperados
    if (context?.documentFragments && context.documentFragments.length > 0) {
      prompt += `CONTEXTO DOCUMENTAL:\n`;
      context.documentFragments.forEach((fragment, index) => {
        prompt += `[Doc ${index + 1}]: ${fragment}\n`;
      });
      prompt += `\nUsa SOLO la información del CONTEXTO DOCUMENTAL para responder. Si la información no está allí, indícalo.\n\n`;
    }

    // Opcional: Historial de conversación para mantener el hilo
    if (context?.previousMessages && context.previousMessages.length > 0) {
      prompt += `HISTORIAL DE CONVERSACIÓN:\n`;
      context.previousMessages.forEach((msg) => {
        prompt += `${msg.role.toUpperCase()}: ${msg.content}\n`;
      });
      prompt += `\n`;
    }

    prompt += `PREGUNTA DEL USUARIO: ${userQuestion}\n`;
    prompt += `RESPUESTA DE CHARLYGPT:`;

    return prompt;
  }
}
