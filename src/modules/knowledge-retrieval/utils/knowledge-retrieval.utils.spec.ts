import { extractSearchTerms } from './knowledge-retrieval.utils';

describe('extractSearchTerms', () => {
  it('extracts unique terms and limits length', () => {
    const terms = extractSearchTerms('Manuel Zapata es gerente de operaciones');
    expect(terms).toEqual(['MANUEL', 'ZAPATA', 'GERENTE', 'OPERACIONES']);
  });

  it('filters short tokens and duplicates', () => {
    const terms = extractSearchTerms('de de la la Manuel Manuel');
    expect(terms).toEqual(['MANUEL']);
  });
});
