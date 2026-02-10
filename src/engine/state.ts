import type { GameState, GameConfig, Player } from './types.js';
import { Role, Phase, PlayerStatus } from './types.js';
import { ROLE_DISTRIBUTION, FOG_INITIAL, FLEA_INITIAL } from './constants.js';
import type { RNG } from '../utils/random.js';
import { defaultRNG } from '../utils/random.js';

function createEmptyRoundEvent(round: number, fog: number, fleas: number) {
  return {
    round,
    fog,
    fleas,
    debugBy: null,
    voteAction: '',
    coyoteKill: null,
    fleaRoll: null,
    fleaDeath: null,
  };
}

export function createInitialState(
  config: GameConfig,
  playerNames: string[],
  humanPlayerIndex: number | null,
  rng: RNG = defaultRNG,
): GameState {
  const dist = ROLE_DISTRIBUTION[config.playerCount];
  if (!dist) {
    throw new Error(`Unsupported player count: ${config.playerCount}`);
  }

  const [catCount, coyoteCount] = dist;
  const roles: Role[] = [
    ...Array<Role>(catCount).fill(Role.Cat),
    ...Array<Role>(coyoteCount).fill(Role.Coyote),
  ];

  // Fisher-Yates shuffle
  for (let i = roles.length - 1; i > 0; i--) {
    const j = rng.nextInt(0, i);
    [roles[i], roles[j]] = [roles[j]!, roles[i]!];
  }

  const players: Player[] = playerNames.map((name, i) => ({
    id: `player_${i}`,
    name,
    role: roles[i]!,
    status: PlayerStatus.Alive,
    isHuman: humanPlayerIndex === i,
  }));

  const fleas = config.beginnerMode ? 0 : FLEA_INITIAL;

  return {
    phase: Phase.NightCoyoteAction,
    round: 1,
    fog: FOG_INITIAL,
    fleas,
    players,
    config,
    winner: null,
    winReason: null,
    messages: [],
    roundEvents: [],
    currentRoundEvent: createEmptyRoundEvent(1, FOG_INITIAL, fleas),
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

/** Visible state for a given player — no information leaks. */
export interface VisibleState {
  phase: Phase;
  round: number;
  fog: number;
  fleas: number;
  players: VisiblePlayer[];
  config: GameConfig;
  winner: Winner | null;
  winReason: string | null;
  messages: import('./types.js').ChatMessage[];
  roundEvents: import('./types.js').RoundEvent[];
  myRole: Role;
  myStatus: PlayerStatus;
  fellowCoyotes: string[]; // only populated for coyotes
  debugVolunteer: string | null;
  debugApproved: boolean;
  voteResult: { option: import('./types.js').VoteOption; target?: string } | null;
}

import type { Winner } from './types.js';

export interface VisiblePlayer {
  id: string;
  name: string;
  status: PlayerStatus;
  role: Role | null; // null if hidden
}

export function getVisibleState(state: GameState, playerId: string): VisibleState {
  const me = state.players.find((p) => p.id === playerId);
  if (!me) throw new Error(`Player not found: ${playerId}`);

  const isCoyote = me.role === Role.Coyote;

  const players: VisiblePlayer[] = state.players.map((p) => {
    let role: Role | null = null;

    // You always see your own role
    if (p.id === playerId) {
      role = p.role;
    }
    // Coyotes see each other
    else if (isCoyote && p.role === Role.Coyote) {
      role = Role.Coyote;
    }
    // Dead players are revealed
    else if (p.status === PlayerStatus.Dead) {
      role = p.role;
    }

    return {
      id: p.id,
      name: p.name,
      status: p.status,
      role,
    };
  });

  const fellowCoyotes = isCoyote
    ? state.players
        .filter((p) => p.role === Role.Coyote && p.id !== playerId)
        .map((p) => p.id)
    : [];

  return {
    phase: state.phase,
    round: state.round,
    fog: state.fog,
    fleas: state.fleas,
    players,
    config: state.config,
    winner: state.winner,
    winReason: state.winReason,
    messages: state.messages,
    roundEvents: state.roundEvents,
    myRole: me.role,
    myStatus: me.status,
    debugVolunteer: state.debugVolunteer,
    debugApproved: state.debugApproved,
    voteResult: state.voteResult,
    fellowCoyotes,
  };
}
