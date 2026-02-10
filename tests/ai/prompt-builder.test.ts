import { describe, it, expect } from 'vitest';
import { buildStateContext, buildSystemPrompt } from '../../src/ai/prompt-builder.js';
import { Phase, PlayerStatus, Role } from '../../src/engine/types.js';
import type { GameState } from '../../src/engine/types.js';
import type { AIPersonality } from '../../src/ai/types.js';

const personality: AIPersonality = {
  name: 'Whiskers',
  trait: 'analytical',
  style: 'Methodical and precise.',
};

function makeState(): GameState {
  return {
    phase: Phase.DayDiscussion,
    round: 2,
    fog: 2,
    fleas: 1,
    players: [
      { id: 'p0', name: 'Whiskers', role: Role.Cat, status: PlayerStatus.Alive, isHuman: false },
      { id: 'p1', name: 'Mittens', role: Role.Cat, status: PlayerStatus.Alive, isHuman: true },
      { id: 'p2', name: 'Shadow', role: Role.Cat, status: PlayerStatus.Dead, isHuman: false },
      { id: 'p3', name: 'Patches', role: Role.Coyote, status: PlayerStatus.Alive, isHuman: false },
      { id: 'p4', name: 'Luna', role: Role.Coyote, status: PlayerStatus.Imprisoned, isHuman: false },
    ],
    config: { playerCount: 5, beginnerMode: false, humanPlayerIndex: 1 },
    winner: null,
    winReason: null,
    messages: [
      { playerId: 'p1', playerName: 'Mittens', text: 'I suspect Shadow was suspicious.', round: 2, phase: Phase.DayDiscussion },
    ],
    roundEvents: [],
    currentRoundEvent: { round: 2, fog: 2, fleas: 1, debugBy: null, voteAction: '', coyoteKill: null, fleaRoll: null, fleaDeath: null },
    coyoteTarget: null,
    fleaRollResult: null,
    fleaDeathTarget: null,
    nightDeaths: [],
    debugVolunteer: null,
    debugApproved: false,
    currentVotes: new Map(),
    voteResult: null,
  };
}

describe('buildSystemPrompt', () => {
  it('includes cat role for cats', () => {
    const prompt = buildSystemPrompt(Role.Cat, personality);
    expect(prompt).toContain('Cat of Cat Town');
    expect(prompt).not.toContain('Coyote hiding');
  });

  it('includes coyote role for coyotes', () => {
    const prompt = buildSystemPrompt(Role.Coyote, personality);
    expect(prompt).toContain('Coyote hiding');
    expect(prompt).not.toContain('Cat of Cat Town');
  });

  it('includes personality', () => {
    const prompt = buildSystemPrompt(Role.Cat, personality);
    expect(prompt).toContain('Whiskers');
    expect(prompt).toContain('analytical');
  });
});

describe('buildStateContext - information barrier', () => {
  it('cat sees own role but not others\' roles (except dead)', () => {
    const state = makeState();
    const context = buildStateContext(state, 'p0'); // Whiskers (cat)
    // Should see own role
    expect(context).toContain('(cat)');
    // Should see dead player's role
    expect(context).toContain('Shadow');
    // Should NOT see living coyote roles
    expect(context).not.toContain('Patches (coyote)');
    expect(context).not.toContain('Luna (coyote)');
  });

  it('coyote sees fellow coyotes', () => {
    const state = makeState();
    const context = buildStateContext(state, 'p3'); // Patches (coyote)
    expect(context).toContain('fellow coyote');
    expect(context).toContain('Luna');
  });

  it('cat does NOT see fellow coyotes section', () => {
    const state = makeState();
    const context = buildStateContext(state, 'p0'); // Whiskers (cat)
    expect(context).not.toContain('fellow coyote');
  });

  it('includes recent discussion messages', () => {
    const state = makeState();
    const context = buildStateContext(state, 'p0');
    expect(context).toContain('Mittens: I suspect Shadow was suspicious.');
  });
});
