import { PlayerStatus, Role } from '../../engine/types.js';
import type { Player } from '../../engine/types.js';
import styles from './PlayerList.module.css';

interface PlayerListProps {
  players: Player[];
  humanPlayerId: string | null;
  showRoles: boolean; // true when game is over
}

const STATUS_BADGES: Record<PlayerStatus, string> = {
  [PlayerStatus.Alive]: 'Alive',
  [PlayerStatus.Imprisoned]: 'Imprisoned',
  [PlayerStatus.Dead]: 'Dead',
};

export function PlayerList({ players, humanPlayerId, showRoles }: PlayerListProps) {
  return (
    <div className={styles.list}>
      <h3 className={styles.heading}>Players</h3>
      {players.map((player) => (
        <div
          key={player.id}
          className={`${styles.card} ${styles[player.status]} ${player.id === humanPlayerId ? styles.you : ''}`}
        >
          <span className={styles.name}>
            {player.name}
            {player.id === humanPlayerId && <span className={styles.youBadge}>YOU</span>}
          </span>
          <div className={styles.badges}>
            {(showRoles || player.id === humanPlayerId || player.status === PlayerStatus.Dead) && (
              <span className={`${styles.role} ${player.role === Role.Coyote ? styles.coyote : styles.cat}`}>
                {player.role === Role.Cat ? 'Cat' : 'Coyote'}
              </span>
            )}
            <span className={`${styles.status} ${styles[`status_${player.status}`]}`}>
              {STATUS_BADGES[player.status]}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
