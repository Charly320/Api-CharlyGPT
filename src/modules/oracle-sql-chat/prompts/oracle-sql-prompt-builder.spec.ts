import { OracleSqlPromptBuilder } from './oracle-sql-prompt-builder';
import { ORACLE_SQL_SYSTEM_PROMPT } from '../../../config/prompts/oracle-sql-system-prompt';

describe('OracleSqlPromptBuilder', () => {
  it('should build a prompt with system prompt and user question', () => {
    const question = 'Explica LEFT JOIN vs INNER JOIN';
    const prompt = OracleSqlPromptBuilder.build(question);

    expect(prompt).toContain(ORACLE_SQL_SYSTEM_PROMPT.trim());
    expect(prompt).toContain(question);
    expect(prompt).toContain('CharlyGpt Oracle SQL:');
  });
});
