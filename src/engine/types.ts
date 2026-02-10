export enum Role {
  Cat = 'cat',
  Coyote = 'coyote',
}

export enum Phase {
  Setup = 'setup',
  NightCoyoteAction = 'night_coyote_action',
  NightFleaRoll = 'night_flea_roll',
  NightResolution = 'night_resolution',
  DayDiscussion = 'day_discussion',
  DayDebug = 'day_debug',
  DayVote = 'day_vote',
  DayVoteResolution = 'day_vote_resolution',
  GameOver = 'game_over',
}

export enum PlayerStatus {
  Alive = 'alive',
  Imprisoned = 'imprisoned',
  Dead = 'dead',
}

export enum VoteOption {
  Imprison = 'imprison',
  Release = 'release',
  NoAction = 'no_action',
}

export enum Winner {
  Cats = 'cats',
  Coyotes = 'coyotes',
}

export interface Player {
  id: string;
  name: string;
  role: Role;
  status: PlayerStatus;
  isHuman: boolean;
}

export interface ChatMessage {
  playerId: string;
  playerName: string;
  text: string;
  round: number;
  phase: Phase;
}

export interface RoundEvent {
  round: number;
  fog: number;
  fleas: number;
  debugBy: string | null;
  voteAction: string;
  coyoteKill: string | null;
  fleaRoll: number | null;
  fleaDeath: string | null;
}

export interface GameConfig {
  playerCount: number;
  beginnerMode: boolean;
  humanPlayerIndex: number | null; // null for spectator mode
}

export interface GameState {
  phase: Phase;
  round: number;
  fog: number;
  fleas: number;
  players: Player[];
  config: GameConfig;
  winner: Winner | null;
  winReason: string | null;
  messages: ChatMessage[];
  roundEvents: RoundEvent[];
  currentRoundEvent: RoundEvent;
  // Night state
  coyoteTarget: string | null;
  fleaRollResult: number | null;
  fleaDeathTarget: string | null;
  nightDeaths: string[];
  // Day state
  debugVolunteer: string | null;
  debugApproved: boolean;
  currentVotes: Map<string, { option: VoteOption; target?: string }>;
  voteResult: { option: VoteOption; target?: string } | null;
}

// --- Actions ---

export interface SetupAction {
  type: 'setup';
  config: GameConfig;
  playerNames: string[];
  humanPlayerIndex: number | null;
}

export interface CoyoteKillAction {
  type: 'coyote_kill';
  targetId: string | null; // null = coyotes choose not to kill
}

export interface FleaRollAction {
  type: 'flea_roll';
  dieRoll: number; // 1-6
  targetRoll: number; // index into eligible players if death occurs
}

export interface NightResolveAction {
  type: 'night_resolve';
}

export interface DiscussionMessageAction {
  type: 'discussion_message';
  playerId: string;
  text: string;
}

export interface EndDiscussionAction {
  type: 'end_discussion';
}

export interface DebugVolunteerAction {
  type: 'debug_volunteer';
  playerId: string | null; // null = no one volunteers
}

export interface DebugVoteAction {
  type: 'debug_vote';
  approved: boolean;
}

export interface CastVoteAction {
  type: 'cast_vote';
  playerId: string;
  option: VoteOption;
  target?: string;
}

export interface ResolveVoteAction {
  type: 'resolve_vote';
}

export type GameAction =
  | SetupAction
  | CoyoteKillAction
  | FleaRollAction
  | NightResolveAction
  | DiscussionMessageAction
  | EndDiscussionAction
  | DebugVolunteerAction
  | DebugVoteAction
  | CastVoteAction
  | ResolveVoteAction;
