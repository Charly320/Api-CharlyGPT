import { Injectable } from '@nestjs/common';

export type QueryIntent =
  | 'ENTITY_SEARCH'
  | 'PROFILE_COMPARISON'
  | 'TECH_SEARCH'
  | 'EXPERIENCE_SEARCH'
  | 'LEADERSHIP_SEARCH'
  | 'DOCUMENT_ANALYSIS'
  | 'GENERAL_RAG';

export interface QueryIntentResult {
  intent: QueryIntent;
  reason: string;
}

@Injectable()
export class QueryIntentService {
  private readonly comparisonKeywords = [
    'mas',
    'mejor',
    'peor',
    'compar',
    'ranking',
    'senior',
    'junior',
    'perfil',
    'fuerte',
    'destaca',
    'destacado',
  ];

  private readonly techKeywords = [
    'informatica',
    'tecnologia',
    'tecnico',
    'tecnica',
    'software',
    'programador',
    'desarrollador',
    'angular',
    'nestjs',
    'oracle',
    'sql',
    'c#',
    'java',
    'python',
  ];

  private readonly experienceKeywords = [
    'experiencia',
    'anos',
    'años',
    'trayectoria',
    'senior',
    'junior',
  ];

  private readonly leadershipKeywords = [
    'lider',
    'liderazgo',
    'gerente',
    'jefe',
    'manager',
    'lead',
  ];

  private readonly entityKeywords = [
    'quien',
    'quien es',
    'cv',
    'curriculum',
    'perfil de',
    'experiencia de',
  ];

  private readonly analysisKeywords = [
    'analiza',
    'resumen',
    'resumir',
    'detalla',
    'detallar',
    'explica',
    'explicar',
  ];

  detect(question: string): QueryIntentResult {
    const normalized = question.toLowerCase();

    if (this.containsAny(normalized, this.leadershipKeywords)) {
      return { intent: 'LEADERSHIP_SEARCH', reason: 'leadership-keywords' };
    }

    if (this.containsAny(normalized, this.experienceKeywords)) {
      return { intent: 'EXPERIENCE_SEARCH', reason: 'experience-keywords' };
    }

    if (this.containsAny(normalized, this.comparisonKeywords)) {
      return { intent: 'PROFILE_COMPARISON', reason: 'comparison-keywords' };
    }

    if (this.containsAny(normalized, this.techKeywords)) {
      return { intent: 'TECH_SEARCH', reason: 'tech-keywords' };
    }

    if (this.containsAny(normalized, this.analysisKeywords)) {
      return { intent: 'DOCUMENT_ANALYSIS', reason: 'analysis-keywords' };
    }

    if (this.containsAny(normalized, this.entityKeywords)) {
      return { intent: 'ENTITY_SEARCH', reason: 'entity-keywords' };
    }

    return { intent: 'GENERAL_RAG', reason: 'fallback' };
  }

  private containsAny(value: string, keywords: string[]): boolean {
    return keywords.some(keyword => value.includes(keyword));
  }
}
