import { Role, PlayerStatus, VoteOption } from '../engine/types.js';
import type { GameState } from '../engine/types.js';
import type { AIPersonality, AIDiscussionResult, AIVoteResult, AICoyoteTargetResult } from './types.js';
import { sendMessage } from './claude-client.js';
import {
  buildSystemPrompt,
  buildDiscussionPrompt,
  buildDebugPrompt,
  buildVotePrompt,
  buildCoyoteTargetPrompt,
} from './prompt-builder.js';

export class AIPlayer {
  readonly playerId: string;
  readonly role: Role;
  readonly personality: AIPersonality;
  private apiKey: string;
  private systemPrompt: string;

  constructor(playerId: string, role: Role, personality: AIPersonality, apiKey: string) {
    this.playerId = playerId;
    this.role = role;
    this.personality = personality;
    this.apiKey = apiKey;
    this.systemPrompt = buildSystemPrompt(role, personality);
  }

  async generateDiscussionMessage(state: GameState): Promise<AIDiscussionResult> {
    try {
      const prompt = buildDiscussionPrompt(state, this.playerId);
      const response = await sendMessage(this.apiKey, this.systemPrompt, prompt);
      return { message: cleanResponse(response) };
    } catch {
      return { message: getFallbackMessage(this.personality) };
    }
  }

  async decideDebug(state: GameState): Promise<boolean> {
    try {
      const prompt = buildDebugPrompt(state, this.playerId);
      const response = await sendMessage(this.apiKey, this.systemPrompt, prompt);
      return response.toLowerCase().includes('yes');
    } catch {
      return Math.random() < 0.4;
    }
  }

  async castVote(state: GameState): Promise<AIVoteResult> {
    try {
      const prompt = buildVotePrompt(state, this.playerId);
      const response = await sendMessage(this.apiKey, this.systemPrompt, prompt);
      return parseVoteResponse(response, state, this.playerId);
    } catch {
      return { option: VoteOption.NoAction };
    }
  }

  async chooseCoyoteTarget(state: GameState): Promise<AICoyoteTargetResult> {
    try {
      const prompt = buildCoyoteTargetPrompt(state, this.playerId);
      const response = await sendMessage(this.apiKey, this.systemPrompt, prompt);
      return parseCoyoteTargetResponse(response, state);
    } catch {
      // Fallback: pick random cat
      const targets = state.players.filter(
        (p) => p.role === Role.Cat && p.status === PlayerStatus.Alive,
      );
      if (targets.length === 0) return { targetId: null };
      return { targetId: targets[Math.floor(Math.random() * targets.length)]!.id };
    }
  }
}

function cleanResponse(response: string): string {
  // Strip quotes, trim
  let cleaned = response.trim();
  if (cleaned.startsWith('"') && cleaned.endsWith('"')) {
    cleaned = cleaned.slice(1, -1);
  }
  // Limit length
  if (cleaned.length > 200) {
    cleaned = cleaned.slice(0, 200) + '...';
  }
  return cleaned;
}

function getFallbackMessage(personality: AIPersonality): string {
  const fallbacks: Record<string, string> = {
    analytical: "Let's look at the facts before making any decisions.",
    empathetic: "I think we should hear everyone out.",
    suspicious: "Something doesn't add up here.",
    charismatic: "Everyone, listen — I have a theory.",
    strategic: "We need to think about the flea risk.",
    impulsive: "I have a strong feeling about this!",
    diplomatic: "Can we find common ground here?",
    quiet: "Hmm.",
    bold: "I'm ready to act. Let's do this.",
    cautious: "Let's not rush into anything.",
  };
  return fallbacks[personality.trait] ?? "Interesting round so far.";
}

function parseVoteResponse(response: string, state: GameState, _voterId: string): AIVoteResult {
  const upper = response.toUpperCase().trim();

  if (upper.includes('NO_ACTION') || upper.includes('NO ACTION')) {
    return { option: VoteOption.NoAction };
  }

  if (upper.includes('IMPRISON')) {
    const name = extractName(response, 'IMPRISON', state);
    if (name) {
      const target = state.players.find(
        (p) => p.name.toLowerCase() === name.toLowerCase() && p.status === PlayerStatus.Alive,
      );
      if (target) return { option: VoteOption.Imprison, target: target.id };
    }
  }

  if (upper.includes('RELEASE')) {
    const name = extractName(response, 'RELEASE', state);
    if (name) {
      const target = state.players.find(
        (p) => p.name.toLowerCase() === name.toLowerCase() && p.status === PlayerStatus.Imprisoned,
      );
      if (target) return { option: VoteOption.Release, target: target.id };
    }
  }

  // Try to match any player name as imprison target
  for (const p of state.players) {
    if (p.status === PlayerStatus.Alive && upper.includes(p.name.toUpperCase())) {
      return { option: VoteOption.Imprison, target: p.id };
    }
  }

  return { option: VoteOption.NoAction };
}

function parseCoyoteTargetResponse(response: string, state: GameState): AICoyoteTargetResult {
  const upper = response.toUpperCase().trim();

  if (upper.includes('PASS') || upper.includes('NO')) {
    return { targetId: null };
  }

  for (const p of state.players) {
    if (p.role === Role.Cat && p.status === PlayerStatus.Alive) {
      if (upper.includes(p.name.toUpperCase())) {
        return { targetId: p.id };
      }
    }
  }

  return { targetId: null };
}

function extractName(response: string, keyword: string, state: GameState): string | null {
  const idx = response.toUpperCase().indexOf(keyword);
  if (idx === -1) return null;
  const after = response.slice(idx + keyword.length).trim();

  // Try matching any known player name
  for (const p of state.players) {
    if (after.toLowerCase().startsWith(p.name.toLowerCase())) {
      return p.name;
    }
  }

  // Take first word
  const firstWord = after.split(/[\s,.!?]+/)[0];
  return firstWord ?? null;
}
