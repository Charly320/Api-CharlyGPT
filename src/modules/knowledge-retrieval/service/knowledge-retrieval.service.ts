import { Injectable, Inject, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OllamaClientService } from '../../shared-ai/service/ollama-client.service';
import { KNOWLEDGE_RETRIEVAL_SYSTEM_PROMPT } from '../prompts/knowledge-retrieval-system-prompt';
import { extractSearchTerms, normalizeWhitespace } from '../utils/knowledge-retrieval.utils';
import type { IKnowledgeRetrievalRepository, KnowledgeDocumentRecord } from '../repository/knowledge-retrieval.repository.interface';
import { KnowledgeSourceDto } from '../interfaces/knowledge-source.interface';
import { AskKnowledgeResponse } from '../dto/response/ask-knowledge.response';
import { QueryIntentService, QueryIntent } from './query-intent.service';

@Injectable()
export class KnowledgeRetrievalService {
  private readonly logger = new Logger(KnowledgeRetrievalService.name);
  private readonly maxDocs = 3;
  private readonly maxComparisonDocs = 5;
  private readonly maxFragmentLength = 800;

  constructor(
    @Inject('IKnowledgeRetrievalRepository')
    private readonly repository: IKnowledgeRetrievalRepository,
    private readonly ollamaClient: OllamaClientService,
    private readonly configService: ConfigService,
    private readonly queryIntentService: QueryIntentService,
  ) {}

  async ask(question: string, usuarioId?: number): Promise<AskKnowledgeResponse> {
    const prepared = await this.preparePrompt(question, usuarioId);
    if (!prepared.sources.length) {
      this.logger.log(`Retrieval sin resultados para: ${question}`);
      return {
        answer: this.getNoSourcesAnswer(),
        sources: [],
      };
    }

    const model = this.configService.get<string>('OLLAMA_MODEL', 'mistral');
    const answer = await this.ollamaClient.generate(prepared.prompt, model);

    return {
      answer: this.appendSourcesToAnswer(answer, prepared.sources),
      sources: prepared.sources,
    };
  }

  async preparePrompt(question: string, usuarioId?: number, conversationContext?: string): Promise<{ prompt: string; sources: KnowledgeSourceDto[]; intent: QueryIntent }> {
    const intentResult = this.queryIntentService.detect(question);
    this.logger.log(`Intent detectado: ${intentResult.intent} (${intentResult.reason})`);

    const sources = await this.retrieveSources(question, intentResult.intent, usuarioId);
    if (!sources.length) {
      return { prompt: '', sources: [], intent: intentResult.intent };
    }

    const sourceSummary = sources.map(source => `${source.nombre} (score ${source.score})`).join(' | ');
    this.logger.log(`Retrieval documentos: ${sourceSummary}`);

    const context = this.buildContextBlock(sources, intentResult.intent);
    this.logger.log(`Contexto enviado a Mistral (chars=${context.length})`);

    const prompt = this.buildPrompt(question, context, intentResult.intent, conversationContext);
    return { prompt, sources, intent: intentResult.intent };
  }

  async retrieveSources(question: string, intent: QueryIntent, usuarioId?: number): Promise<KnowledgeSourceDto[]> {
    if (intent === 'PROFILE_COMPARISON' || intent === 'EXPERIENCE_SEARCH') {
      if (usuarioId) {
        const docs = await this.repository.listDocumentsForComparison(usuarioId, this.maxComparisonDocs);
        return docs.map(doc => this.mapToSource(doc, []));
      }
    }

    const terms = extractSearchTerms(question);
    if (!terms.length) return [];

    this.logger.log(`Retrieval terms: ${terms.join(', ')}`);

    const docs = await this.repository.searchDocuments(terms, intent === 'PROFILE_COMPARISON' ? this.maxComparisonDocs : this.maxDocs);
    return docs.map(doc => this.mapToSource(doc, terms));
  }

  buildContextBlock(sources: KnowledgeSourceDto[], intent: QueryIntent): string {
    if (intent === 'PROFILE_COMPARISON' || intent === 'EXPERIENCE_SEARCH') {
      return sources
        .map((source, index) => {
          return `Perfil ${index + 1}: ${source.nombre}\nArea: ${source.areaProfesional ?? 'N/D'}\nRol: ${source.rolPrincipal ?? 'N/D'}\nSeniority: ${source.nivelSeniority ?? 'N/D'}\nExperiencia: ${source.anosExperiencia ?? 'N/D'}\nScore tecnico: ${source.perfilTecnicoScore ?? source.score}\nTecnologias: ${(source.tecnologias || []).join(', ')}\nSkills: ${(source.skills || []).join(', ')}\nEmpresas: ${(source.empresasDestacadas || []).join(', ')}\nResumen: ${source.fragmento}`;
        })
        .join('\n\n');
    }

    if (intent === 'TECH_SEARCH' || intent === 'LEADERSHIP_SEARCH') {
      return sources
        .map((source, index) => {
          return `Perfil ${index + 1}: ${source.nombre}\nArea: ${source.areaProfesional ?? 'N/D'}\nRol: ${source.rolPrincipal ?? 'N/D'}\nSeniority: ${source.nivelSeniority ?? 'N/D'}\nTecnologias: ${(source.tecnologias || []).join(', ')}\nSkills: ${(source.skills || []).join(', ')}\nResumen: ${source.fragmento}`;
        })
        .join('\n\n');
    }

    return sources
      .map((source, index) => {
        return `Documento ${index + 1}: ${source.nombre} (score ${source.score})\n${source.fragmento}`;
      })
      .join('\n\n');
  }

  buildPrompt(question: string, context: string, intent: QueryIntent, conversationContext?: string): string {
    const historyBlock = conversationContext
      ? `\n\nHistorial de la conversacion:\n${conversationContext}`
      : '';

    if (intent === 'PROFILE_COMPARISON' || intent === 'EXPERIENCE_SEARCH') {
      return `${KNOWLEDGE_RETRIEVAL_SYSTEM_PROMPT}\n\nAnaliza los siguientes perfiles profesionales obtenidos desde la base documental. Determina la respuesta a la pregunta comparativa y explica tu razonamiento.\n\nPerfiles:\n${context}${historyBlock}\n\nPregunta del usuario:\n${question}\n\nRespuesta:`;
    }

    if (intent === 'TECH_SEARCH') {
      return `${KNOWLEDGE_RETRIEVAL_SYSTEM_PROMPT}\n\nAnaliza los siguientes perfiles y responde usando la metadata tecnica disponible (tecnologias, skills, seniority).\n\nPerfiles:\n${context}${historyBlock}\n\nPregunta del usuario:\n${question}\n\nRespuesta:`;
    }

    if (intent === 'LEADERSHIP_SEARCH') {
      return `${KNOWLEDGE_RETRIEVAL_SYSTEM_PROMPT}\n\nIdentifica perfiles con liderazgo basado en rol, skills y experiencia. Explica brevemente el criterio.\n\nPerfiles:\n${context}${historyBlock}\n\nPregunta del usuario:\n${question}\n\nRespuesta:`;
    }

    if (intent === 'DOCUMENT_ANALYSIS') {
      return `${KNOWLEDGE_RETRIEVAL_SYSTEM_PROMPT}\n\nAnaliza el siguiente contenido documental y responde con detalle usando solo la informacion disponible.\n\nDocumentos:\n${context}${historyBlock}\n\nPregunta del usuario:\n${question}\n\nRespuesta:`;
    }

    return `${KNOWLEDGE_RETRIEVAL_SYSTEM_PROMPT}\n\nBase documental:\n${context}${historyBlock}\n\nPregunta del usuario:\n${question}\n\nRespuesta:`;
  }

  appendSourcesToAnswer(answer: string, sources: KnowledgeSourceDto[]): string {
    if (!sources.length) return answer;

    const fuentes = sources
      .map(source => `- ${source.nombre} (score ${source.score})`)
      .join('\n');

    return `${answer}\n\nFuentes:\n${fuentes}`;
  }

  getNoSourcesAnswer(): string {
    return 'No encontré información relevante en la base documental indexada.';
  }

  private mapToSource(doc: KnowledgeDocumentRecord, terms: string[]): KnowledgeSourceDto {
    const textoBase = doc.resumen || doc.texto || '';
    const fragmento = this.buildFragment(textoBase, terms);

    return {
      id: doc.id,
      nombre: doc.nombre,
      tipo: doc.tipo || 'Documento',
      score: doc.relevancia ?? doc.score ?? 0,
      fragmento,
      tags: doc.tags || [],
      areaProfesional: doc.areaProfesional ?? null,
      rolPrincipal: doc.rolPrincipal ?? null,
      nivelSeniority: doc.nivelSeniority ?? null,
      tecnologias: doc.tecnologias ?? [],
      skills: doc.skills ?? [],
      anosExperiencia: doc.anosExperiencia ?? null,
      empresasDestacadas: doc.empresasDestacadas ?? [],
      universidades: doc.universidades ?? [],
      certificaciones: doc.certificaciones ?? [],
      perfilTecnicoScore: doc.perfilTecnicoScore ?? null,
    };
  }

  private buildFragment(text: string, terms: string[]): string {
    const normalized = normalizeWhitespace(text);
    if (!normalized) return '';

    if (!terms.length) {
      return normalized.substring(0, this.maxFragmentLength);
    }

    const matchIndex = this.findBestMatchIndex(normalized, terms);
    if (matchIndex < 0) {
      return normalized.substring(0, this.maxFragmentLength);
    }

    const start = Math.max(matchIndex - Math.floor(this.maxFragmentLength / 2), 0);
    const end = Math.min(start + this.maxFragmentLength, normalized.length);
    return normalized.substring(start, end);
  }

  private findBestMatchIndex(text: string, terms: string[]): number {
    const upperText = text.toUpperCase();
    for (const term of terms) {
      const idx = upperText.indexOf(term.toUpperCase());
      if (idx >= 0) return idx;
    }
    return -1;
  }
}
