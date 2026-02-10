import { useRef } from 'react';
import { AIPlayer } from '../../ai/ai-player.js';
import { PERSONALITIES } from '../../ai/personalities.js';
import type { GameState } from '../../engine/types.js';
import { PlayerStatus, Role, VoteOption } from '../../engine/types.js';
import { FOG_COYOTE_KILL_THRESHOLD } from '../../engine/constants.js';

export interface AIPlayersHook {
  initialized: boolean;
  initPlayers: (state: GameState, apiKey: string) => void;
  runCoyoteNight: (state: GameState) => Promise<string | null>;
  runDiscussion: (state: GameState) => Promise<Array<{ playerId: string; text: string }>>;
  runDebug: (state: GameState) => Promise<{ volunteerId: string | null; approved: boolean }>;
  runVoting: (state: GameState) => Promise<Array<{ playerId: string; option: VoteOption; target?: string }>>;
}

export function useAIPlayers(): AIPlayersHook {
  const playersRef = useRef<Map<string, AIPlayer>>(new Map());
  const initializedRef = useRef(false);

  function initPlayers(state: GameState, apiKey: string) {
    if (initializedRef.current) return;

    const aiPlayers = state.players.filter((p) => !p.isHuman);
    for (let i = 0; i < aiPlayers.length; i++) {
      const p = aiPlayers[i]!;
      const personality = PERSONALITIES[i % PERSONALITIES.length]!;
      const ai = new AIPlayer(p.id, p.role, personality, apiKey);
      playersRef.current.set(p.id, ai);
    }
    initializedRef.current = true;
  }

  async function runCoyoteNight(state: GameState): Promise<string | null> {
    if (state.fog < FOG_COYOTE_KILL_THRESHOLD) return null;

    const freeCoyotes = state.players.filter(
      (p) => p.role === Role.Coyote && p.status === PlayerStatus.Alive,
    );
    if (freeCoyotes.length === 0) return null;

    // First coyote decides target
    const firstCoyote = playersRef.current.get(freeCoyotes[0]!.id);
    if (!firstCoyote) return null;

    const result = await firstCoyote.chooseCoyoteTarget(state);
    return result.targetId;
  }

  async function runDiscussion(
    state: GameState,
  ): Promise<Array<{ playerId: string; text: string }>> {
    const messages: Array<{ playerId: string; text: string }> = [];

    // Pick 2-3 AI players to speak this round
    const speakers = state.players.filter(
      (p) => !p.isHuman && p.status !== PlayerStatus.Dead,
    );

    const count = Math.min(speakers.length, Math.floor(Math.random() * 2) + 2);
    const shuffled = [...speakers].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, count);

    for (const speaker of selected) {
      const ai = playersRef.current.get(speaker.id);
      if (!ai) continue;

      const result = await ai.generateDiscussionMessage(state);
      messages.push({ playerId: speaker.id, text: result.message });
    }

    return messages;
  }

  async function runDebug(
    state: GameState,
  ): Promise<{ volunteerId: string | null; approved: boolean }> {
    const eligible = state.players.filter(
      (p) => !p.isHuman && p.status === PlayerStatus.Alive,
    );

    // Ask each AI if they want to volunteer
    for (const player of eligible) {
      const ai = playersRef.current.get(player.id);
      if (!ai) continue;

      const wantsToDebug = await ai.decideDebug(state);
      if (wantsToDebug) {
        // Simple majority approval (AI always approves for now)
        return { volunteerId: player.id, approved: true };
      }
    }

    return { volunteerId: null, approved: false };
  }

  async function runVoting(
    state: GameState,
  ): Promise<Array<{ playerId: string; option: VoteOption; target?: string }>> {
    const votes: Array<{ playerId: string; option: VoteOption; target?: string }> = [];

    const voters = state.players.filter(
      (p) =>
        !p.isHuman &&
        p.status === PlayerStatus.Alive &&
        p.id !== state.debugVolunteer,
    );

    for (const voter of voters) {
      const ai = playersRef.current.get(voter.id);
      if (!ai) {
        votes.push({ playerId: voter.id, option: VoteOption.NoAction });
        continue;
      }

      const result = await ai.castVote(state);
      votes.push({ playerId: voter.id, option: result.option, target: result.target });
    }

    return votes;
  }

  return {
    initialized: initializedRef.current,
    initPlayers,
    runCoyoteNight,
    runDiscussion,
    runDebug,
    runVoting,
  };
}
