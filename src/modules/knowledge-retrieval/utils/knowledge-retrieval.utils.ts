export const MAX_SEARCH_TERMS = 5;

export function extractSearchTerms(question: string): string[] {
  if (!question) return [];

  const tokens = question
    .replace(/[^A-Za-z0-9\s]/g, ' ')
    .split(/\s+/)
    .map(token => token.trim())
    .filter(token => token.length >= 3)
    .map(token => token.toUpperCase());

  const unique = Array.from(new Set(tokens));
  return unique.slice(0, MAX_SEARCH_TERMS);
}

export function normalizeWhitespace(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}
