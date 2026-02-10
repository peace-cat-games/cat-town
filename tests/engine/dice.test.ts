import { describe, it, expect } from 'vitest';
import { resolveFleaRoll, getFleaEligiblePlayers } from '../../src/engine/dice.js';
import { PlayerStatus, Role } from '../../src/engine/types.js';
import type { Player } from '../../src/engine/types.js';

function makePlayers(count: number): Player[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `player_${i}`,
    name: `Player ${i}`,
    role: i === 0 ? Role.Coyote : Role.Cat,
    status: PlayerStatus.Alive,
    isHuman: false,
  }));
}

describe('resolveFleaRoll', () => {
  it('returns no death when flea count is 0', () => {
    const result = resolveFleaRoll(0, 3, makePlayers(6), 0);
    expect(result.died).toBe(false);
    expect(result.victimId).toBeNull();
  });

  it('returns no death when roll > flea count', () => {
    const result = resolveFleaRoll(2, 3, makePlayers(6), 0);
    expect(result.died).toBe(false);
  });

  it('returns death when roll <= flea count', () => {
    const players = makePlayers(6);
    const result = resolveFleaRoll(3, 2, players, 0);
    expect(result.died).toBe(true);
    expect(result.victimId).toBe('player_0');
  });

  it('selects correct victim based on targetRoll', () => {
    const players = makePlayers(6);
    const result = resolveFleaRoll(3, 1, players, 4);
    expect(result.died).toBe(true);
    expect(result.victimId).toBe('player_4');
  });

  it('wraps targetRoll around eligible player count', () => {
    const players = makePlayers(3);
    const result = resolveFleaRoll(5, 1, players, 5); // 5 % 3 = 2
    expect(result.died).toBe(true);
    expect(result.victimId).toBe('player_2');
  });

  it('returns no death when no eligible players', () => {
    const result = resolveFleaRoll(3, 1, [], 0);
    expect(result.died).toBe(false);
  });

  it('kills on exact match (roll === flea count)', () => {
    const players = makePlayers(4);
    const result = resolveFleaRoll(4, 4, players, 1);
    expect(result.died).toBe(true);
    expect(result.victimId).toBe('player_1');
  });
});

describe('getFleaEligiblePlayers', () => {
  it('excludes dead and imprisoned players', () => {
    const players: Player[] = [
      { id: 'p0', name: 'A', role: Role.Cat, status: PlayerStatus.Alive, isHuman: false },
      { id: 'p1', name: 'B', role: Role.Cat, status: PlayerStatus.Dead, isHuman: false },
      { id: 'p2', name: 'C', role: Role.Coyote, status: PlayerStatus.Imprisoned, isHuman: false },
      { id: 'p3', name: 'D', role: Role.Cat, status: PlayerStatus.Alive, isHuman: false },
    ];
    const eligible = getFleaEligiblePlayers(players);
    expect(eligible.map((p) => p.id)).toEqual(['p0', 'p3']);
  });
});
