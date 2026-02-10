import type { RoundEvent } from '../../engine/types.js';
import styles from './TurnTracker.module.css';

interface TurnTrackerProps {
  events: RoundEvent[];
}

export function TurnTracker({ events }: TurnTrackerProps) {
  if (events.length === 0) return null;

  return (
    <div className={styles.container}>
      <h3 className={styles.heading}>Turn History</h3>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Rnd</th>
              <th>Fog</th>
              <th>Fleas</th>
              <th>Debug</th>
              <th>Vote</th>
              <th>Coyote Kill</th>
              <th>Flea Roll</th>
              <th>Flea Death</th>
            </tr>
          </thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.round}>
                <td>{e.round}</td>
                <td>{e.fog}</td>
                <td>{e.fleas}</td>
                <td>{e.debugBy ?? '-'}</td>
                <td>{e.voteAction || '-'}</td>
                <td>{e.coyoteKill ?? '-'}</td>
                <td>{e.fleaRoll ?? '-'}</td>
                <td>{e.fleaDeath ?? '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
