import { NESTJS_SYSTEM_PROMPT } from '../../../config/prompts/nestjs-system-prompt';

export class NestjsPromptBuilder {
  static build(userQuestion: string): string {
    return `${NESTJS_SYSTEM_PROMPT}
Usuario:
${userQuestion}
CharlyGpt NestJS:`;
  }
}
