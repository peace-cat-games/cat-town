import { describe, it, expect } from 'vitest';
import { validateAction, getEligibleVoters } from '../../src/engine/actions.js';
import { Phase, PlayerStatus, Role, VoteOption } from '../../src/engine/types.js';
import type { GameState, GameAction } from '../../src/engine/types.js';

function makeState(overrides: Partial<GameState> = {}): GameState {
  return {
    phase: Phase.NightCoyoteAction,
    round: 1,
    fog: 3,
    fleas: 1,
    players: [
      { id: 'p0', name: 'Cat0', role: Role.Cat, status: PlayerStatus.Alive, isHuman: false },
      { id: 'p1', name: 'Cat1', role: Role.Cat, status: PlayerStatus.Alive, isHuman: false },
      { id: 'p2', name: 'Cat2', role: Role.Cat, status: PlayerStatus.Alive, isHuman: false },
      { id: 'p3', name: 'Cat3', role: Role.Cat, status: PlayerStatus.Alive, isHuman: false },
      { id: 'p4', name: 'Coy0', role: Role.Coyote, status: PlayerStatus.Alive, isHuman: false },
      { id: 'p5', name: 'Coy1', role: Role.Coyote, status: PlayerStatus.Alive, isHuman: false },
    ],
    config: { playerCount: 6, beginnerMode: false, humanPlayerIndex: null },
    winner: null,
    winReason: null,
    messages: [],
    roundEvents: [],
    currentRoundEvent: { round: 1, fog: 3, fleas: 1, debugBy: null, voteAction: '', coyoteKill: null, fleaRoll: null, fleaDeath: null },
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

describe('validateAction - coyote_kill', () => {
  it('allows killing a cat when fog >= 2', () => {
    const action: GameAction = { type: 'coyote_kill', targetId: 'p0' };
    expect(validateAction(makeState(), action)).toBeNull();
  });

  it('allows choosing not to kill', () => {
    const action: GameAction = { type: 'coyote_kill', targetId: null };
    expect(validateAction(makeState(), action)).toBeNull();
  });

  it('rejects killing when fog < 2', () => {
    const state = makeState({ fog: 1 });
    const action: GameAction = { type: 'coyote_kill', targetId: 'p0' };
    expect(validateAction(state, action)).toContain('thin');
  });

  it('rejects killing a coyote', () => {
    const action: GameAction = { type: 'coyote_kill', targetId: 'p4' };
    expect(validateAction(makeState(), action)).toContain('coyote');
  });

  it('rejects killing an imprisoned player', () => {
    const state = makeState({
      players: [
        { id: 'p0', name: 'Cat0', role: Role.Cat, status: PlayerStatus.Imprisoned, isHuman: false },
        ...makeState().players.slice(1),
      ],
    });
    const action: GameAction = { type: 'coyote_kill', targetId: 'p0' };
    expect(validateAction(state, action)).toContain('not alive');
  });

  it('rejects wrong phase', () => {
    const state = makeState({ phase: Phase.DayDiscussion });
    const action: GameAction = { type: 'coyote_kill', targetId: 'p0' };
    expect(validateAction(state, action)).toContain('Not coyote');
  });
});

describe('validateAction - flea_roll', () => {
  it('accepts valid roll in correct phase', () => {
    const state = makeState({ phase: Phase.NightFleaRoll });
    const action: GameAction = { type: 'flea_roll', dieRoll: 3, targetRoll: 0 };
    expect(validateAction(state, action)).toBeNull();
  });

  it('rejects invalid die value', () => {
    const state = makeState({ phase: Phase.NightFleaRoll });
    const action: GameAction = { type: 'flea_roll', dieRoll: 7, targetRoll: 0 };
    expect(validateAction(state, action)).toContain('1-6');
  });
});

describe('validateAction - discussion_message', () => {
  it('allows living players to speak', () => {
    const state = makeState({ phase: Phase.DayDiscussion });
    const action: GameAction = { type: 'discussion_message', playerId: 'p0', text: 'hello' };
    expect(validateAction(state, action)).toBeNull();
  });

  it('allows imprisoned players to speak', () => {
    const state = makeState({
      phase: Phase.DayDiscussion,
      players: [
        { id: 'p0', name: 'Cat0', role: Role.Cat, status: PlayerStatus.Imprisoned, isHuman: false },
        ...makeState().players.slice(1),
      ],
    });
    const action: GameAction = { type: 'discussion_message', playerId: 'p0', text: 'hello' };
    expect(validateAction(state, action)).toBeNull();
  });

  it('rejects dead players', () => {
    const state = makeState({
      phase: Phase.DayDiscussion,
      players: [
        { id: 'p0', name: 'Cat0', role: Role.Cat, status: PlayerStatus.Dead, isHuman: false },
        ...makeState().players.slice(1),
      ],
    });
    const action: GameAction = { type: 'discussion_message', playerId: 'p0', text: 'hello' };
    expect(validateAction(state, action)).toContain('Dead');
  });
});

describe('validateAction - debug_volunteer', () => {
  it('allows living non-imprisoned player', () => {
    const state = makeState({ phase: Phase.DayDebug });
    const action: GameAction = { type: 'debug_volunteer', playerId: 'p0' };
    expect(validateAction(state, action)).toBeNull();
  });

  it('allows null (no volunteer)', () => {
    const state = makeState({ phase: Phase.DayDebug });
    const action: GameAction = { type: 'debug_volunteer', playerId: null };
    expect(validateAction(state, action)).toBeNull();
  });

  it('rejects imprisoned player volunteering', () => {
    const state = makeState({
      phase: Phase.DayDebug,
      players: [
        { id: 'p0', name: 'Cat0', role: Role.Cat, status: PlayerStatus.Imprisoned, isHuman: false },
        ...makeState().players.slice(1),
      ],
    });
    const action: GameAction = { type: 'debug_volunteer', playerId: 'p0' };
    expect(validateAction(state, action)).toContain('non-imprisoned');
  });
});

describe('validateAction - cast_vote', () => {
  it('allows living non-imprisoned non-debugger to vote', () => {
    const state = makeState({ phase: Phase.DayVote });
    const action: GameAction = { type: 'cast_vote', playerId: 'p0', option: VoteOption.NoAction };
    expect(validateAction(state, action)).toBeNull();
  });

  it('rejects debugger from voting', () => {
    const state = makeState({ phase: Phase.DayVote, debugVolunteer: 'p0' });
    const action: GameAction = { type: 'cast_vote', playerId: 'p0', option: VoteOption.NoAction };
    expect(validateAction(state, action)).toContain('Debugger');
  });

  it('requires target for imprison', () => {
    const state = makeState({ phase: Phase.DayVote });
    const action: GameAction = { type: 'cast_vote', playerId: 'p0', option: VoteOption.Imprison };
    expect(validateAction(state, action)).toContain('target');
  });

  it('rejects imprisoning a dead player', () => {
    const state = makeState({
      phase: Phase.DayVote,
      players: [
        ...makeState().players.slice(0, 2),
        { id: 'p2', name: 'Cat2', role: Role.Cat, status: PlayerStatus.Dead, isHuman: false },
        ...makeState().players.slice(3),
      ],
    });
    const action: GameAction = { type: 'cast_vote', playerId: 'p0', option: VoteOption.Imprison, target: 'p2' };
    expect(validateAction(state, action)).toContain('Cannot imprison');
  });

  it('requires target for release', () => {
    const state = makeState({ phase: Phase.DayVote });
    const action: GameAction = { type: 'cast_vote', playerId: 'p0', option: VoteOption.Release };
    expect(validateAction(state, action)).toContain('prisoner');
  });

  it('rejects releasing a non-imprisoned player', () => {
    const state = makeState({ phase: Phase.DayVote });
    const action: GameAction = { type: 'cast_vote', playerId: 'p0', option: VoteOption.Release, target: 'p1' };
    expect(validateAction(state, action)).toContain('not in prison');
  });
});

describe('getEligibleVoters', () => {
  it('excludes dead, imprisoned, and debugger', () => {
    const state = makeState({
      players: [
        { id: 'p0', name: 'Cat0', role: Role.Cat, status: PlayerStatus.Alive, isHuman: false },
        { id: 'p1', name: 'Cat1', role: Role.Cat, status: PlayerStatus.Dead, isHuman: false },
        { id: 'p2', name: 'Cat2', role: Role.Cat, status: PlayerStatus.Imprisoned, isHuman: false },
        { id: 'p3', name: 'Cat3', role: Role.Cat, status: PlayerStatus.Alive, isHuman: false },
        { id: 'p4', name: 'Coy0', role: Role.Coyote, status: PlayerStatus.Alive, isHuman: false },
      ],
      debugVolunteer: 'p3',
    });
    const eligible = getEligibleVoters(state);
    expect(eligible).toEqual(['p0', 'p4']);
  });
});
