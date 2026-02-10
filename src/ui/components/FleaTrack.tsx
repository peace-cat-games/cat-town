import styles from './FleaTrack.module.css';

interface FleaTrackProps {
  fleas: number;
  beginnerMode: boolean;
}

const PERCENTAGES = [0, 17, 33, 50, 67, 83];

export function FleaTrack({ fleas, beginnerMode }: FleaTrackProps) {
  if (beginnerMode) {
    return (
      <div className={styles.track}>
        <span className={styles.label}>Fleas</span>
        <span className={styles.disabled}>Disabled (beginner mode)</span>
      </div>
    );
  }

  return (
    <div className={styles.track}>
      <span className={styles.label}>Fleas</span>
      <div className={styles.dots}>
        {[0, 1, 2, 3, 4, 5].map((level) => (
          <div
            key={level}
            className={`${styles.dot} ${fleas >= level && level > 0 ? styles.active : ''} ${level === 0 && fleas === 0 ? styles.safe : ''} ${level === 5 && fleas >= 5 ? styles.danger : ''}`}
          >
            {level}
          </div>
        ))}
      </div>
      <span className={styles.status}>
        {PERCENTAGES[fleas] ?? 0}% death chance
      </span>
    </div>
  );
}
