export type BlockType = 'ones' | 'tens' | 'hundreds';

export interface BlockInstance {
  id: string;
  type: BlockType;
}
