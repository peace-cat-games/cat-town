import type { GameState, GameAction, RoundEvent } from './types.js';
import { Phase, PlayerStatus, VoteOption } from './types.js';
import { FLEA_CAP } from './constants.js';
import { validateAction, getEligibleVoters } from './actions.js';
import { resolveFleaRoll, getFleaEligiblePlayers } from './dice.js';
import { checkWinConditions } from './win-conditions.js';
import { createInitialState } from './state.js';
import type { RNG } from '../utils/random.js';

export class CatTownEngine {
  private state: GameState;

  constructor(state: GameState) {
    this.state = state;
  }

  static newGame(
    playerCount: number,
    playerNames: string[],
    humanPlayerIndex: number | null,
    beginnerMode: boolean,
    rng?: RNG,
  ): CatTownEngine {
    const config = { playerCount, beginnerMode, humanPlayerIndex };
    const state = createInitialState(config, playerNames, humanPlayerIndex, rng);
    return new CatTownEngine(state);
  }

  getState(): GameState {
    return this.state;
  }

  dispatch(action: GameAction): GameState {
    const error = validateAction(this.state, action);
    if (error) throw new Error(error);

    switch (action.type) {
      case 'coyote_kill':
        return this.handleCoyoteKill(action.targetId);
      case 'flea_roll':
        return this.handleFleaRoll(action.dieRoll, action.targetRoll);
      case 'night_resolve':
        return this.handleNightResolve();
      case 'discussion_message':
        return this.handleDiscussionMessage(action.playerId, action.text);
      case 'end_discussion':
        return this.handleEndDiscussion();
      case 'debug_volunteer':
        return this.handleDebugVolunteer(action.playerId);
      case 'debug_vote':
        return this.handleDebugVote(action.approved);
      case 'cast_vote':
        return this.handleCastVote(action.playerId, action.option, action.target);
      case 'resolve_vote':
        return this.handleResolveVote();
      default:
        throw new Error('Unknown action');
    }
  }

  private handleCoyoteKill(targetId: string | null): GameState {
    this.state = {
      ...this.state,
      coyoteTarget: targetId,
      phase: this.state.config.beginnerMode ? Phase.NightResolution : Phase.NightFleaRoll,
    };
    return this.state;
  }

  private handleFleaRoll(dieRoll: number, targetRoll: number): GameState {
    const eligible = getFleaEligiblePlayers(this.state.players);
    const result = resolveFleaRoll(this.state.fleas, dieRoll, eligible, targetRoll);

    this.state = {
      ...this.state,
      fleaRollResult: dieRoll,
      fleaDeathTarget: result.victimId,
      phase: Phase.NightResolution,
    };
    return this.state;
  }

  private handleNightResolve(): GameState {
    const deaths: string[] = [];
    const players = this.state.players.map((p) => ({ ...p }));

    // Coyote kill
    if (this.state.coyoteTarget) {
      const target = players.find((p) => p.id === this.state.coyoteTarget);
      if (target && target.status === PlayerStatus.Alive) {
        target.status = PlayerStatus.Dead;
        deaths.push(target.id);
      }
    }

    // Flea death (may overlap with coyote kill — same target = 1 death)
    if (this.state.fleaDeathTarget) {
      const target = players.find((p) => p.id === this.state.fleaDeathTarget);
      if (target && target.status !== PlayerStatus.Dead) {
        target.status = PlayerStatus.Dead;
        deaths.push(target.id);
      }
    }

    // Update round event
    const currentRoundEvent: RoundEvent = {
      ...this.state.currentRoundEvent,
      coyoteKill: this.state.coyoteTarget
        ? (players.find((p) => p.id === this.state.coyoteTarget)?.name ?? null)
        : null,
      fleaRoll: this.state.fleaRollResult,
      fleaDeath: this.state.fleaDeathTarget
        ? (players.find((p) => p.id === this.state.fleaDeathTarget)?.name ?? null)
        : null,
    };

    this.state = {
      ...this.state,
      players,
      nightDeaths: deaths,
      currentRoundEvent,
      phase: Phase.DayDiscussion,
    };

    // Check for coyote win after night deaths
    const winCheck = checkWinConditions(this.state);
    if (winCheck.winner) {
      this.state = {
        ...this.state,
        winner: winCheck.winner,
        winReason: winCheck.reason,
        phase: Phase.GameOver,
      };
    }

    return this.state;
  }

  private handleDiscussionMessage(playerId: string, text: string): GameState {
    const player = this.state.players.find((p) => p.id === playerId)!;
    this.state = {
      ...this.state,
      messages: [
        ...this.state.messages,
        {
          playerId,
          playerName: player.name,
          text,
          round: this.state.round,
          phase: Phase.DayDiscussion,
        },
      ],
    };
    return this.state;
  }

  private handleEndDiscussion(): GameState {
    this.state = { ...this.state, phase: Phase.DayDebug };
    return this.state;
  }

  private handleDebugVolunteer(playerId: string | null): GameState {
    if (playerId === null) {
      // No one volunteers, skip to vote
      this.state = { ...this.state, debugVolunteer: null, phase: Phase.DayVote };
      return this.state;
    }
    this.state = { ...this.state, debugVolunteer: playerId };
    return this.state;
  }

  private handleDebugVote(approved: boolean): GameState {
    if (!approved) {
      this.state = { ...this.state, debugApproved: false, phase: Phase.DayVote };
      return this.state;
    }

    // Debug succeeds: Fog -1, Fleas -1 (min 0)
    const newFog = Math.max(0, this.state.fog - 1);
    const newFleas = this.state.config.beginnerMode
      ? this.state.fleas
      : Math.max(0, this.state.fleas - 1);

    const volunteer = this.state.players.find((p) => p.id === this.state.debugVolunteer);
    const currentRoundEvent: RoundEvent = {
      ...this.state.currentRoundEvent,
      debugBy: volunteer?.name ?? null,
      fog: newFog,
      fleas: newFleas,
    };

    this.state = {
      ...this.state,
      fog: newFog,
      fleas: newFleas,
      debugApproved: true,
      currentRoundEvent,
      phase: Phase.DayVote,
    };
    return this.state;
  }

  private handleCastVote(
    playerId: string,
    option: VoteOption,
    target?: string,
  ): GameState {
    const newVotes = new Map(this.state.currentVotes);
    newVotes.set(playerId, { option, target });
    this.state = { ...this.state, currentVotes: newVotes };

    // Check if all eligible voters have voted
    const eligible = getEligibleVoters(this.state);
    const allVoted = eligible.every((id) => newVotes.has(id));
    if (allVoted) {
      this.state = { ...this.state, phase: Phase.DayVoteResolution };
    }
    return this.state;
  }

  private handleResolveVote(): GameState {
    const eligible = getEligibleVoters(this.state);
    const majority = Math.floor(eligible.length / 2) + 1;

    // Tally votes
    const tally = new Map<string, number>();
    for (const [, vote] of this.state.currentVotes) {
      const key =
        vote.option === VoteOption.NoAction
          ? 'no_action'
          : `${vote.option}:${vote.target ?? ''}`;
      tally.set(key, (tally.get(key) ?? 0) + 1);
    }

    // Find winner
    let winningOption: VoteOption = VoteOption.NoAction;
    let winningTarget: string | undefined;
    let maxVotes = 0;
    let tied = false;

    for (const [key, count] of tally) {
      if (count > maxVotes) {
        maxVotes = count;
        tied = false;
        if (key === 'no_action') {
          winningOption = VoteOption.NoAction;
          winningTarget = undefined;
        } else {
          const [opt, tgt] = key.split(':');
          winningOption = opt as VoteOption;
          winningTarget = tgt;
        }
      } else if (count === maxVotes) {
        tied = true;
      }
    }

    // Tie or no majority = no action
    if (tied || maxVotes < majority) {
      winningOption = VoteOption.NoAction;
      winningTarget = undefined;
    }

    const players = this.state.players.map((p) => ({ ...p }));
    let newFleas = this.state.fleas;
    let voteActionStr = 'No action';

    if (winningOption === VoteOption.Imprison && winningTarget) {
      const target = players.find((p) => p.id === winningTarget);
      if (target) {
        target.status = PlayerStatus.Imprisoned;
        if (!this.state.config.beginnerMode) {
          newFleas = Math.min(FLEA_CAP, newFleas + 1);
        }
        voteActionStr = `Imprison ${target.name}`;
      }
    } else if (winningOption === VoteOption.Release && winningTarget) {
      const target = players.find((p) => p.id === winningTarget);
      if (target) {
        target.status = PlayerStatus.Alive;
        voteActionStr = `Release ${target.name}`;
      }
    }

    const currentRoundEvent: RoundEvent = {
      ...this.state.currentRoundEvent,
      voteAction: voteActionStr,
      fleas: newFleas,
    };

    this.state = {
      ...this.state,
      players,
      fleas: newFleas,
      voteResult: { option: winningOption, target: winningTarget },
      currentRoundEvent,
    };

    // Win check after vote resolution
    const winCheck = checkWinConditions(this.state);
    if (winCheck.winner) {
      this.state = {
        ...this.state,
        winner: winCheck.winner,
        winReason: winCheck.reason,
        phase: Phase.GameOver,
        roundEvents: [...this.state.roundEvents, currentRoundEvent],
      };
      return this.state;
    }

    // Advance to next round (night)
    const nextRound = this.state.round + 1;
    this.state = {
      ...this.state,
      phase: Phase.NightCoyoteAction,
      round: nextRound,
      roundEvents: [...this.state.roundEvents, currentRoundEvent],
      currentRoundEvent: {
        round: nextRound,
        fog: this.state.fog,
        fleas: newFleas,
        debugBy: null,
        voteAction: '',
        coyoteKill: null,
        fleaRoll: null,
        fleaDeath: null,
      },
      // Reset per-round state
      coyoteTarget: null,
      fleaRollResult: null,
      fleaDeathTarget: null,
      nightDeaths: [],
      debugVolunteer: null,
      debugApproved: false,
      currentVotes: new Map(),
      voteResult: null,
    };

    return this.state;
  }
}
