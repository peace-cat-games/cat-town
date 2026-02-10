import type { GameState, GameAction } from './types.js';
import { Phase, PlayerStatus, Role, VoteOption } from './types.js';
import { FOG_COYOTE_KILL_THRESHOLD } from './constants.js';

export function validateAction(state: GameState, action: GameAction): string | null {
  switch (action.type) {
    case 'setup':
      return state.phase === Phase.Setup ? null : 'Game already started.';

    case 'coyote_kill':
      return validateCoyoteKill(state, action.targetId);

    case 'flea_roll':
      if (state.phase !== Phase.NightFleaRoll) return 'Not flea roll phase.';
      if (action.dieRoll < 1 || action.dieRoll > 6) return 'Die roll must be 1-6.';
      return null;

    case 'night_resolve':
      return state.phase === Phase.NightResolution ? null : 'Not night resolution phase.';

    case 'discussion_message':
      return validateDiscussionMessage(state, action.playerId);

    case 'end_discussion':
      return state.phase === Phase.DayDiscussion ? null : 'Not discussion phase.';

    case 'debug_volunteer':
      return validateDebugVolunteer(state, action.playerId);

    case 'debug_vote':
      if (state.phase !== Phase.DayDebug) return 'Not debug phase.';
      if (!state.debugVolunteer) return 'No one volunteered to debug.';
      return null;

    case 'cast_vote':
      return validateCastVote(state, action.playerId, action.option, action.target);

    case 'resolve_vote':
      return state.phase === Phase.DayVoteResolution ? null : 'Not vote resolution phase.';

    default:
      return 'Unknown action type.';
  }
}

function validateCoyoteKill(state: GameState, targetId: string | null): string | null {
  if (state.phase !== Phase.NightCoyoteAction) return 'Not coyote action phase.';

  if (targetId === null) return null; // choosing not to kill

  if (state.fog < FOG_COYOTE_KILL_THRESHOLD) return 'Fog is too thin to kill.';

  const target = state.players.find((p) => p.id === targetId);
  if (!target) return 'Target not found.';
  if (target.status !== PlayerStatus.Alive) return 'Target is not alive and free.';
  if (target.role === Role.Coyote) return 'Cannot kill a fellow coyote.';

  return null;
}

function validateDiscussionMessage(state: GameState, playerId: string): string | null {
  if (state.phase !== Phase.DayDiscussion) return 'Not discussion phase.';
  const player = state.players.find((p) => p.id === playerId);
  if (!player) return 'Player not found.';
  if (player.status === PlayerStatus.Dead) return 'Dead players cannot speak.';
  return null;
}

function validateDebugVolunteer(state: GameState, playerId: string | null): string | null {
  if (state.phase !== Phase.DayDebug) return 'Not debug phase.';
  if (playerId === null) return null; // no one volunteers
  const player = state.players.find((p) => p.id === playerId);
  if (!player) return 'Player not found.';
  if (player.status !== PlayerStatus.Alive) return 'Only living, non-imprisoned players can debug.';
  return null;
}

function validateCastVote(
  state: GameState,
  playerId: string,
  option: VoteOption,
  target?: string,
): string | null {
  if (state.phase !== Phase.DayVote) return 'Not vote phase.';

  const player = state.players.find((p) => p.id === playerId);
  if (!player) return 'Player not found.';
  if (player.status !== PlayerStatus.Alive) return 'Only living, non-imprisoned players can vote.';
  if (state.debugVolunteer === playerId) return 'Debugger cannot vote this round.';

  if (option === VoteOption.Imprison) {
    if (!target) return 'Must specify a target to imprison.';
    const t = state.players.find((p) => p.id === target);
    if (!t) return 'Target not found.';
    if (t.status !== PlayerStatus.Alive) return 'Cannot imprison this player.';
  }

  if (option === VoteOption.Release) {
    if (!target) return 'Must specify a prisoner to release.';
    const t = state.players.find((p) => p.id === target);
    if (!t) return 'Target not found.';
    if (t.status !== PlayerStatus.Imprisoned) return 'Target is not in prison.';
  }

  return null;
}

/** Get eligible voters for the current phase. */
export function getEligibleVoters(state: GameState): string[] {
  return state.players
    .filter(
      (p) =>
        p.status === PlayerStatus.Alive &&
        p.id !== state.debugVolunteer,
    )
    .map((p) => p.id);
}
