import { NestjsPromptBuilder } from './nestjs-prompt-builder';
import { NESTJS_SYSTEM_PROMPT } from '../../../config/prompts/nestjs-system-prompt';

describe('NestjsPromptBuilder', () => {
  it('should build a prompt with system prompt and user question', () => {
    const question = 'Explica un modulo NestJS';
    const prompt = NestjsPromptBuilder.build(question);

    expect(prompt).toContain(NESTJS_SYSTEM_PROMPT.trim());
    expect(prompt).toContain(question);
    expect(prompt).toContain('CharlyGpt NestJS:');
  });
});
