import {
  AiResponseBlock,
  AiResponseBlockType,
} from './types/ai-response-block';

type TagDefinition = {
  type: AiResponseBlockType;
  openTag: string;
  closeTag: string;
};

const TAG_DEFINITIONS: TagDefinition[] = [
  { type: 'oracle-sql', openTag: '<oracle-sql>', closeTag: '</oracle-sql>' },
  {
    type: 'angular-code',
    openTag: '<angular-code>',
    closeTag: '</angular-code>',
  },
  { type: 'nest-code', openTag: '<nest-code>', closeTag: '</nest-code>' },
];

export function parseAiResponseBlocks(answer: string): AiResponseBlock[] {
  const blocksWithIndex: Array<AiResponseBlock & { index: number }> = [];

  TAG_DEFINITIONS.forEach((def) => {
    const regex = new RegExp(`${def.openTag}[\\s\\S]*?${def.closeTag}`, 'g');

    let match: RegExpExecArray | null;
    while ((match = regex.exec(answer)) !== null) {
      const raw = match[0];
      const content = raw
        .replace(def.openTag, '')
        .replace(def.closeTag, '')
        .trim();

      blocksWithIndex.push({
        type: def.type,
        content,
        raw,
        index: match.index,
      });
    }
  });

  return blocksWithIndex
    .sort((a, b) => a.index - b.index)
    .map((item) => ({
      type: item.type,
      content: item.content,
      raw: item.raw,
    }));
}
