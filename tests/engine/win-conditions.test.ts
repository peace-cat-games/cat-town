import { describe, it, expect } from 'vitest';
import { checkCatWin, checkCoyoteWin, checkWinConditions } from '../../src/engine/win-conditions.js';
import { Phase, PlayerStatus, Role, Winner } from '../../src/engine/types.js';
import type { GameState } from '../../src/engine/types.js';

function makeState(overrides: Partial<GameState> = {}): GameState {
  return {
    phase: Phase.DayVoteResolution,
    round: 3,
    fog: 0,
    fleas: 0,
    players: [
      { id: 'c0', name: 'Cat0', role: Role.Cat, status: PlayerStatus.Alive, isHuman: false },
      { id: 'c1', name: 'Cat1', role: Role.Cat, status: PlayerStatus.Alive, isHuman: false },
      { id: 'y0', name: 'Coy0', role: Role.Coyote, status: PlayerStatus.Imprisoned, isHuman: false },
    ],
    config: { playerCount: 5, beginnerMode: false, humanPlayerIndex: null },
    winner: null,
    winReason: null,
    messages: [],
    roundEvents: [],
    currentRoundEvent: { round: 3, fog: 0, fleas: 0, debugBy: null, voteAction: '', coyoteKill: null, fleaRoll: null, fleaDeath: null },
    coyoteTarget: null,
    fleaRollResult: null,
    fleaDeathTarget: null,
    nightDeaths: [],
    debugVolunteer: null,
    debugApproved: false,
    currentVotes: new Map(),
    voteResult: null,
    ...overrides,
  };
}

describe('checkCatWin', () => {
  it('returns true when all conditions met', () => {
    expect(checkCatWin(makeState())).toBe(true);
  });

  it('returns false when fog > 0', () => {
    expect(checkCatWin(makeState({ fog: 1 }))).toBe(false);
  });

  it('returns false when fleas > 0', () => {
    expect(checkCatWin(makeState({ fleas: 1 }))).toBe(false);
  });

  it('returns false when a coyote is still free', () => {
    const state = makeState({
      players: [
        { id: 'c0', name: 'Cat0', role: Role.Cat, status: PlayerStatus.Alive, isHuman: false },
        { id: 'y0', name: 'Coy0', role: Role.Coyote, status: PlayerStatus.Alive, isHuman: false },
      ],
    });
    expect(checkCatWin(state)).toBe(false);
  });

  it('returns false when a cat is in prison', () => {
    const state = makeState({
      players: [
        { id: 'c0', name: 'Cat0', role: Role.Cat, status: PlayerStatus.Imprisoned, isHuman: false },
        { id: 'c1', name: 'Cat1', role: Role.Cat, status: PlayerStatus.Alive, isHuman: false },
        { id: 'y0', name: 'Coy0', role: Role.Coyote, status: PlayerStatus.Imprisoned, isHuman: false },
      ],
    });
    expect(checkCatWin(state)).toBe(false);
  });

  it('returns false when all cats are dead', () => {
    const state = makeState({
      players: [
        { id: 'c0', name: 'Cat0', role: Role.Cat, status: PlayerStatus.Dead, isHuman: false },
        { id: 'y0', name: 'Coy0', role: Role.Coyote, status: PlayerStatus.Imprisoned, isHuman: false },
      ],
    });
    expect(checkCatWin(state)).toBe(false);
  });

  it('counts dead coyotes as satisfied (no need to imprison)', () => {
    const state = makeState({
      players: [
        { id: 'c0', name: 'Cat0', role: Role.Cat, status: PlayerStatus.Alive, isHuman: false },
        { id: 'y0', name: 'Coy0', role: Role.Coyote, status: PlayerStatus.Dead, isHuman: false },
      ],
    });
    expect(checkCatWin(state)).toBe(true);
  });

  it('returns true in beginner mode even with fleas > 0 (fleas not tracked)', () => {
    const state = makeState({
      fleas: 2,
      config: { playerCount: 6, beginnerMode: true, humanPlayerIndex: null },
    });
    expect(checkCatWin(state)).toBe(true);
  });
});

describe('checkCoyoteWin', () => {
  it('returns coyote win when all cats dead', () => {
    const state = makeState({
      players: [
        { id: 'c0', name: 'Cat0', role: Role.Cat, status: PlayerStatus.Dead, isHuman: false },
        { id: 'y0', name: 'Coy0', role: Role.Coyote, status: PlayerStatus.Alive, isHuman: false },
      ],
    });
    const result = checkCoyoteWin(state);
    expect(result.winner).toBe(Winner.Coyotes);
    expect(result.reason).toContain('dead');
  });

  it('returns coyote win when all living cats imprisoned', () => {
    const state = makeState({
      players: [
        { id: 'c0', name: 'Cat0', role: Role.Cat, status: PlayerStatus.Imprisoned, isHuman: false },
        { id: 'c1', name: 'Cat1', role: Role.Cat, status: PlayerStatus.Dead, isHuman: false },
        { id: 'y0', name: 'Coy0', role: Role.Coyote, status: PlayerStatus.Alive, isHuman: false },
      ],
    });
    const result = checkCoyoteWin(state);
    expect(result.winner).toBe(Winner.Coyotes);
    expect(result.reason).toContain('prison');
  });

  it('returns coyote win on collapse (fleas=5, fog>0)', () => {
    const state = makeState({ fleas: 5, fog: 1 });
    const result = checkCoyoteWin(state);
    expect(result.winner).toBe(Winner.Coyotes);
    expect(result.reason).toContain('Collapse');
  });

  it('no collapse in beginner mode', () => {
    const state = makeState({
      fleas: 5,
      fog: 1,
      config: { playerCount: 6, beginnerMode: true, humanPlayerIndex: null },
    });
    const result = checkCoyoteWin(state);
    expect(result.winner).toBeNull();
  });

  it('returns coyote win on round limit in beginner mode', () => {
    const state = makeState({
      round: 7,
      fog: 1,
      config: { playerCount: 6, beginnerMode: true, humanPlayerIndex: null },
    });
    const result = checkCoyoteWin(state);
    expect(result.winner).toBe(Winner.Coyotes);
    expect(result.reason).toContain('Time');
  });

  it('no win when game is still in progress', () => {
    const result = checkCoyoteWin(makeState());
    expect(result.winner).toBeNull();
  });
});

describe('checkWinConditions', () => {
  it('prefers cat win over coyote check', () => {
    const result = checkWinConditions(makeState());
    expect(result.winner).toBe(Winner.Cats);
  });
});
