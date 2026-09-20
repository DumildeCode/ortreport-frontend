export type BlockScope = 'SUBSCRIPTION' | 'MODULE' | 'FEATURE';

export interface Block {
  readonly id: string;
  readonly subscriptionRef: string;
  readonly scope: BlockScope;
  readonly targetId: string | null;
  readonly reason: string;
  readonly createdAt: string;
  readonly createdBy: string;
}
