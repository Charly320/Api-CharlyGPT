import { parseAiResponseBlocks } from './ai-response-parser';

describe('parseAiResponseBlocks', () => {
  it('should detect tagged blocks in order', () => {
    const answer = `Antes\n<oracle-sql>\n\`\`\`sql\nSELECT 1 FROM dual;\n\`\`\`\n</oracle-sql>\nDespues\n<angular-code>\n\`\`\`typescript\nconst x = 1;\n\`\`\`\n</angular-code>`;

    const blocks = parseAiResponseBlocks(answer);

    expect(blocks).toHaveLength(2);
    expect(blocks[0].type).toBe('oracle-sql');
    expect(blocks[1].type).toBe('angular-code');
  });
});
