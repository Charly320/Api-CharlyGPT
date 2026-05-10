export type AiResponseBlockType = 'oracle-sql' | 'angular-code' | 'nest-code';

export interface AiResponseBlock {
  type: AiResponseBlockType;
  content: string;
  raw: string;
}
