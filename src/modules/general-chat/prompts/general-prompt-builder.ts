import { GENERAL_SYSTEM_PROMPT } from '../../../config/prompts/general-system-prompt';

export class GeneralPromptBuilder {
  static build(userQuestion: string): string {
    return `${GENERAL_SYSTEM_PROMPT}
Usuario:
${userQuestion}
CharlyGpt:`;
  }
}
