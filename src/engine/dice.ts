import type { Player } from './types.js';
import { PlayerStatus } from './types.js';

export interface FleaRollOutcome {
  died: boolean;
  victimId: string | null;
}

/**
 * Determine flea roll outcome.
 * @param fleaCount Current flea count (0 = no roll needed)
 * @param dieRoll The d6 result (1-6)
 * @param eligiblePlayers Living non-imprisoned players
 * @param targetRoll Index to select victim from eligible players (0-based)
 */
export function resolveFleaRoll(
  fleaCount: number,
  dieRoll: number,
  eligiblePlayers: Player[],
  targetRoll: number,
): FleaRollOutcome {
  if (fleaCount === 0 || eligiblePlayers.length === 0) {
    return { died: false, victimId: null };
  }

  if (dieRoll <= fleaCount) {
    const idx = targetRoll % eligiblePlayers.length;
    const victim = eligiblePlayers[idx];
    return { died: true, victimId: victim ? victim.id : null };
  }

  return { died: false, victimId: null };
}

/** Get players eligible for flea death (living, not imprisoned). */
export function getFleaEligiblePlayers(players: Player[]): Player[] {
  return players.filter((p) => p.status === PlayerStatus.Alive);
}
