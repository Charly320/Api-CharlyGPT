import { ORACLE_SQL_SYSTEM_PROMPT } from '../../../config/prompts/oracle-sql-system-prompt';

export class OracleSqlPromptBuilder {
  static build(userQuestion: string): string {
    return `${ORACLE_SQL_SYSTEM_PROMPT}
Usuario:
${userQuestion}
CharlyGpt Oracle SQL:`;
  }
}
