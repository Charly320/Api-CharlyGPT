import { AngularPromptBuilder } from './angular-prompt-builder';
import { ANGULAR_SYSTEM_PROMPT } from '../../../config/prompts/angular-system-prompt';

describe('AngularPromptBuilder', () => {
  it('should build a prompt with system prompt and user question', () => {
    const question = 'Genera un componente standalone';
    const prompt = AngularPromptBuilder.build(question);

    expect(prompt).toContain(ANGULAR_SYSTEM_PROMPT.trim());
    expect(prompt).toContain(question);
    expect(prompt).toContain('CharlyGpt Angular:');
  });
});
