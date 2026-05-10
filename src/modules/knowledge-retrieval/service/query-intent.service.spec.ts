import { QueryIntentService } from './query-intent.service';

describe('QueryIntentService', () => {
  const service = new QueryIntentService();

  it('detects profile comparison intent', () => {
    const result = service.detect('Quien tiene el perfil mas tecnico?');
    expect(result.intent).toBe('PROFILE_COMPARISON');
  });

  it('detects tech search intent', () => {
    const result = service.detect('Quien trabaja con Angular y Oracle?');
    expect(result.intent).toBe('TECH_SEARCH');
  });

  it('detects experience intent', () => {
    const result = service.detect('Quien tiene mas anos de experiencia?');
    expect(result.intent).toBe('EXPERIENCE_SEARCH');
  });

  it('detects leadership intent', () => {
    const result = service.detect('Quien tiene liderazgo?');
    expect(result.intent).toBe('LEADERSHIP_SEARCH');
  });

  it('detects entity intent', () => {
    const result = service.detect('Quien es Manuel Zapata');
    expect(result.intent).toBe('ENTITY_SEARCH');
  });

  it('falls back to general rag', () => {
    const result = service.detect('Que opinas del proceso de onboarding?');
    expect(result.intent).toBe('GENERAL_RAG');
  });
});
