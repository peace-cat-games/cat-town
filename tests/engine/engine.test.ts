import { describe, it, expect } from 'vitest';
import { CatTownEngine } from '../../src/engine/engine.js';
import { Phase, PlayerStatus, Role, VoteOption, Winner } from '../../src/engine/types.js';
import { SeededRandom } from '../../src/utils/random.js';

function makeEngine(seed = 42, playerCount = 6, beginnerMode = false) {
  const rng = new SeededRandom(seed);
  const names = ['Whiskers', 'Mittens', 'Shadow', 'Patches', 'Luna', 'Felix'].slice(0, playerCount);
  return CatTownEngine.newGame(playerCount, names, null, beginnerMode, rng);
}

describe('CatTownEngine - setup', () => {
  it('creates initial state with correct player count', () => {
    const engine = makeEngine();
    const state = engine.getState();
    expect(state.players).toHaveLength(6);
    expect(state.phase).toBe(Phase.NightCoyoteAction);
    expect(state.round).toBe(1);
    expect(state.fog).toBe(3);
    expect(state.fleas).toBe(1);
  });

  it('distributes correct number of cats and coyotes', () => {
    const engine = makeEngine();
    const state = engine.getState();
    const cats = state.players.filter((p) => p.role === Role.Cat);
    const coyotes = state.players.filter((p) => p.role === Role.Coyote);
    expect(cats).toHaveLength(4);
    expect(coyotes).toHaveLength(2);
  });

  it('uses seeded RNG for deterministic role assignment', () => {
    const e1 = makeEngine(123);
    const e2 = makeEngine(123);
    const roles1 = e1.getState().players.map((p) => p.role);
    const roles2 = e2.getState().players.map((p) => p.role);
    expect(roles1).toEqual(roles2);
  });

  it('beginner mode starts with fleas=0', () => {
    const engine = makeEngine(42, 6, true);
    expect(engine.getState().fleas).toBe(0);
  });
});

describe('CatTownEngine - phase transitions', () => {
  it('night coyote action → flea roll (standard) or night resolution (beginner)', () => {
    const standard = makeEngine();
    standard.dispatch({ type: 'coyote_kill', targetId: null });
    expect(standard.getState().phase).toBe(Phase.NightFleaRoll);

    const beginner = makeEngine(42, 6, true);
    beginner.dispatch({ type: 'coyote_kill', targetId: null });
    expect(beginner.getState().phase).toBe(Phase.NightResolution);
  });

  it('flea roll → night resolution', () => {
    const engine = makeEngine();
    engine.dispatch({ type: 'coyote_kill', targetId: null });
    engine.dispatch({ type: 'flea_roll', dieRoll: 6, targetRoll: 0 });
    expect(engine.getState().phase).toBe(Phase.NightResolution);
  });

  it('night resolution → day discussion', () => {
    const engine = makeEngine();
    engine.dispatch({ type: 'coyote_kill', targetId: null });
    engine.dispatch({ type: 'flea_roll', dieRoll: 6, targetRoll: 0 });
    engine.dispatch({ type: 'night_resolve' });
    expect(engine.getState().phase).toBe(Phase.DayDiscussion);
  });

  it('end discussion → day debug', () => {
    const engine = makeEngine();
    engine.dispatch({ type: 'coyote_kill', targetId: null });
    engine.dispatch({ type: 'flea_roll', dieRoll: 6, targetRoll: 0 });
    engine.dispatch({ type: 'night_resolve' });
    engine.dispatch({ type: 'end_discussion' });
    expect(engine.getState().phase).toBe(Phase.DayDebug);
  });

  it('no debug volunteer → day vote', () => {
    const engine = makeEngine();
    engine.dispatch({ type: 'coyote_kill', targetId: null });
    engine.dispatch({ type: 'flea_roll', dieRoll: 6, targetRoll: 0 });
    engine.dispatch({ type: 'night_resolve' });
    engine.dispatch({ type: 'end_discussion' });
    engine.dispatch({ type: 'debug_volunteer', playerId: null });
    expect(engine.getState().phase).toBe(Phase.DayVote);
  });
});

describe('CatTownEngine - coyote kill', () => {
  it('kills a cat at night', () => {
    const engine = makeEngine();
    const state = engine.getState();
    const cat = state.players.find((p) => p.role === Role.Cat)!;
    engine.dispatch({ type: 'coyote_kill', targetId: cat.id });
    engine.dispatch({ type: 'flea_roll', dieRoll: 6, targetRoll: 0 });
    engine.dispatch({ type: 'night_resolve' });
    const after = engine.getState();
    const victim = after.players.find((p) => p.id === cat.id)!;
    expect(victim.status).toBe(PlayerStatus.Dead);
    expect(after.nightDeaths).toContain(cat.id);
  });
});

describe('CatTownEngine - debug', () => {
  function toDebugPhase() {
    const engine = makeEngine();
    engine.dispatch({ type: 'coyote_kill', targetId: null });
    engine.dispatch({ type: 'flea_roll', dieRoll: 6, targetRoll: 0 });
    engine.dispatch({ type: 'night_resolve' });
    engine.dispatch({ type: 'end_discussion' });
    return engine;
  }

  it('successful debug reduces fog and fleas', () => {
    const engine = toDebugPhase();
    const state = engine.getState();
    engine.dispatch({ type: 'debug_volunteer', playerId: state.players[0]!.id });
    engine.dispatch({ type: 'debug_vote', approved: true });
    const after = engine.getState();
    expect(after.fog).toBe(2);
    expect(after.fleas).toBe(0);
    expect(after.debugApproved).toBe(true);
    expect(after.phase).toBe(Phase.DayVote);
  });

  it('rejected debug moves to vote without changing tracks', () => {
    const engine = toDebugPhase();
    const state = engine.getState();
    engine.dispatch({ type: 'debug_volunteer', playerId: state.players[0]!.id });
    engine.dispatch({ type: 'debug_vote', approved: false });
    const after = engine.getState();
    expect(after.fog).toBe(3);
    expect(after.fleas).toBe(1);
    expect(after.phase).toBe(Phase.DayVote);
  });
});

describe('CatTownEngine - voting', () => {
  function toVotePhase() {
    const engine = makeEngine();
    engine.dispatch({ type: 'coyote_kill', targetId: null });
    engine.dispatch({ type: 'flea_roll', dieRoll: 6, targetRoll: 0 });
    engine.dispatch({ type: 'night_resolve' });
    engine.dispatch({ type: 'end_discussion' });
    engine.dispatch({ type: 'debug_volunteer', playerId: null });
    return engine;
  }

  it('imprisonment increases fleas and moves to next round', () => {
    const engine = toVotePhase();
    const state = engine.getState();
    const target = state.players[0]!;
    const voters = state.players.filter(
      (p) => p.status === PlayerStatus.Alive && p.id !== state.debugVolunteer,
    );

    for (const voter of voters) {
      engine.dispatch({ type: 'cast_vote', playerId: voter.id, option: VoteOption.Imprison, target: target.id });
    }
    engine.dispatch({ type: 'resolve_vote' });
    const after = engine.getState();
    const imprisoned = after.players.find((p) => p.id === target.id)!;
    expect(imprisoned.status).toBe(PlayerStatus.Imprisoned);
    expect(after.fleas).toBe(2);
    expect(after.round).toBe(2);
    expect(after.phase).toBe(Phase.NightCoyoteAction);
  });

  it('no-action vote leaves state unchanged', () => {
    const engine = toVotePhase();
    const state = engine.getState();
    const voters = state.players.filter((p) => p.status === PlayerStatus.Alive);

    for (const voter of voters) {
      engine.dispatch({ type: 'cast_vote', playerId: voter.id, option: VoteOption.NoAction });
    }
    engine.dispatch({ type: 'resolve_vote' });
    const after = engine.getState();
    expect(after.fleas).toBe(1);
    expect(after.round).toBe(2);
  });

  it('tie results in no action', () => {
    const engine = toVotePhase();
    const state = engine.getState();
    const voters = state.players.filter((p) => p.status === PlayerStatus.Alive);

    // Half vote imprison, half vote no action → tie → no action
    voters.forEach((voter, i) => {
      if (i < Math.floor(voters.length / 2)) {
        engine.dispatch({ type: 'cast_vote', playerId: voter.id, option: VoteOption.Imprison, target: voters[0]!.id });
      } else {
        engine.dispatch({ type: 'cast_vote', playerId: voter.id, option: VoteOption.NoAction });
      }
    });
    engine.dispatch({ type: 'resolve_vote' });
    const after = engine.getState();
    // With 6 players, 3 vs 3 is a tie — no action. voteResult is reset on round advance,
    // so check the round event instead.
    const lastEvent = after.roundEvents[after.roundEvents.length - 1];
    expect(lastEvent?.voteAction).toBe('No action');
  });
});

describe('CatTownEngine - full game scenario', () => {
  it('cats can win by debugging and imprisoning all coyotes', () => {
    const engine = makeEngine(100);
    const state = engine.getState();
    const coyotes = state.players.filter((p) => p.role === Role.Coyote);
    const cats = state.players.filter((p) => p.role === Role.Cat);

    function doNight(coyoteTarget: string | null = null) {
      engine.dispatch({ type: 'coyote_kill', targetId: coyoteTarget });
      engine.dispatch({ type: 'flea_roll', dieRoll: 6, targetRoll: 0 }); // always safe
      engine.dispatch({ type: 'night_resolve' });
    }

    function doDay(debugger_: string | null, imprisonTarget: string | null) {
      engine.dispatch({ type: 'end_discussion' });
      if (debugger_) {
        engine.dispatch({ type: 'debug_volunteer', playerId: debugger_ });
        engine.dispatch({ type: 'debug_vote', approved: true });
      } else {
        engine.dispatch({ type: 'debug_volunteer', playerId: null });
      }

      const currentState = engine.getState();
      const eligible = currentState.players.filter(
        (p) => p.status === PlayerStatus.Alive && p.id !== currentState.debugVolunteer,
      );

      if (imprisonTarget) {
        for (const voter of eligible) {
          engine.dispatch({ type: 'cast_vote', playerId: voter.id, option: VoteOption.Imprison, target: imprisonTarget });
        }
      } else {
        for (const voter of eligible) {
          engine.dispatch({ type: 'cast_vote', playerId: voter.id, option: VoteOption.NoAction });
        }
      }
      engine.dispatch({ type: 'resolve_vote' });
    }

    // Round 1: Night (no kill for test simplicity), Debug (fog 3→2, flea 1→0), Imprison coyote 0
    doNight();
    doDay(cats[0]!.id, coyotes[0]!.id);
    // Fog=2, Fleas=1 (debug: -1, imprison: +1)

    // Round 2: Night, Debug (fog 2→1, flea 1→0), Imprison coyote 1
    doNight();
    doDay(cats[1]!.id, coyotes[1]!.id);
    // Fog=1, Fleas=1 (debug: -1, imprison: +1)

    // Round 3: Night, Debug (fog 1→0, flea 1→0), No action
    doNight();
    doDay(cats[2]!.id, null);
    // Fog=0, Fleas=0, both coyotes imprisoned, cats alive, no cat in prison

    const finalState = engine.getState();
    expect(finalState.winner).toBe(Winner.Cats);
    expect(finalState.phase).toBe(Phase.GameOver);
  });
});
