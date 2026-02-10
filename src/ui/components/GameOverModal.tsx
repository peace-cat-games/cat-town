import { Winner, Role } from '../../engine/types.js';
import type { Player } from '../../engine/types.js';
import styles from './GameOverModal.module.css';

interface GameOverModalProps {
  winner: Winner;
  reason: string;
  players: Player[];
  onReset: () => void;
}

export function GameOverModal({ winner, reason, players, onReset }: GameOverModalProps) {
  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <h2 className={`${styles.title} ${winner === Winner.Cats ? styles.catWin : styles.coyoteWin}`}>
          {winner === Winner.Cats ? 'Cats Win!' : 'Coyotes Win!'}
        </h2>
        <p className={styles.reason}>{reason}</p>

        <div className={styles.roles}>
          <h3 className={styles.rolesHeading}>Role Reveals</h3>
          {players.map((p) => (
            <div key={p.id} className={styles.roleRow}>
              <span className={styles.playerName}>{p.name}</span>
              <span className={`${styles.role} ${p.role === Role.Coyote ? styles.coyoteRole : styles.catRole}`}>
                {p.role === Role.Cat ? 'Cat' : 'Coyote'}
              </span>
            </div>
          ))}
        </div>

        <button onClick={onReset} className={styles.playAgain}>
          Play Again
        </button>
      </div>
    </div>
  );
}
