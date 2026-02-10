import type { GameState } from './types.js';
import { Role, PlayerStatus, Winner } from './types.js';

export interface WinCheckResult {
  winner: Winner | null;
  reason: string | null;
}

export function checkCatWin(state: GameState): boolean {
  const { fog, fleas, players, config } = state;

  // In beginner mode, fleas are not tracked — treat as 0
  const effectiveFleas = config.beginnerMode ? 0 : fleas;

  if (fog !== 0) return false;
  if (effectiveFleas !== 0) return false;

  const livingCats = players.filter(
    (p) => p.role === Role.Cat && p.status !== PlayerStatus.Dead,
  );
  if (livingCats.length === 0) return false;

  // No cat in prison
  if (livingCats.some((p) => p.status === PlayerStatus.Imprisoned)) return false;

  // All living coyotes must be imprisoned (dead coyotes are fine)
  const livingCoyotes = players.filter(
    (p) => p.role === Role.Coyote && p.status !== PlayerStatus.Dead,
  );
  if (livingCoyotes.some((p) => p.status !== PlayerStatus.Imprisoned)) return false;

  return true;
}

export function checkCoyoteWin(state: GameState): WinCheckResult {
  const { fog, fleas, players, config } = state;

  const livingCats = players.filter(
    (p) => p.role === Role.Cat && p.status !== PlayerStatus.Dead,
  );

  // All cats dead
  if (livingCats.length === 0) {
    return { winner: Winner.Coyotes, reason: 'All cats are dead.' };
  }

  // All living cats imprisoned
  if (livingCats.every((p) => p.status === PlayerStatus.Imprisoned)) {
    return { winner: Winner.Coyotes, reason: 'All living cats are in prison.' };
  }

  // Collapse: Fleas = 5 and Fog > 0 (not in beginner mode)
  if (!config.beginnerMode && fleas >= 5 && fog > 0) {
    return { winner: Winner.Coyotes, reason: 'Collapse — fleas overwhelmed the town.' };
  }

  // Beginner mode: round limit exceeded
  if (config.beginnerMode && state.round > config.playerCount) {
    return { winner: Winner.Coyotes, reason: 'Time ran out — coyotes win.' };
  }

  return { winner: null, reason: null };
}

export function checkWinConditions(state: GameState): WinCheckResult {
  if (checkCatWin(state)) {
    return { winner: Winner.Cats, reason: 'Cat Town stands! Fog cleared, fleas gone, coyotes found.' };
  }
  return checkCoyoteWin(state);
}
