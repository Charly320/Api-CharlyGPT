import { GeneralPromptBuilder } from './general-prompt-builder';
import { GENERAL_SYSTEM_PROMPT } from '../../../config/prompts/general-system-prompt';

describe('GeneralPromptBuilder', () => {
  it('should build a prompt with system prompt and user question', () => {
    const question = 'Hola, necesito ayuda';
    const prompt = GeneralPromptBuilder.build(question);

    expect(prompt).toContain(GENERAL_SYSTEM_PROMPT.trim());
    expect(prompt).toContain(question);
    expect(prompt).toContain('CharlyGpt:');
  });
});
