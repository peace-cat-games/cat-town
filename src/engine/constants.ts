/** Role distribution: playerCount → [cats, coyotes] */
export const ROLE_DISTRIBUTION: Record<number, [number, number]> = {
  5: [4, 1],
  6: [4, 2],
  7: [5, 2],
  8: [6, 2],
  9: [6, 3],
  10: [7, 3],
};

export const FOG_INITIAL = 3;
export const FLEA_INITIAL = 1;
export const FLEA_CAP = 5;

/** Fog threshold at or above which coyotes can kill. */
export const FOG_COYOTE_KILL_THRESHOLD = 2;
