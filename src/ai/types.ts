import type { VoteOption } from '../engine/types.js';

export interface AIPersonality {
  name: string;
  trait: string;
  style: string;
}

export interface AIDiscussionResult {
  message: string;
}

export interface AIDebugResult {
  volunteer: boolean;
}

export interface AIVoteResult {
  option: VoteOption;
  target?: string;
}

export interface AICoyoteTargetResult {
  targetId: string | null;
}
