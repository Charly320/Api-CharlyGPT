import { ANGULAR_SYSTEM_PROMPT } from '../../../config/prompts/angular-system-prompt';

export class AngularPromptBuilder {
  static build(userQuestion: string): string {
    return `${ANGULAR_SYSTEM_PROMPT}
Usuario:
${userQuestion}
CharlyGpt Angular:`;
  }
}
