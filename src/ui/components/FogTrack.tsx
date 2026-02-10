import styles from './FogTrack.module.css';

interface FogTrackProps {
  fog: number;
}

export function FogTrack({ fog }: FogTrackProps) {
  return (
    <div className={styles.track}>
      <span className={styles.label}>Fog</span>
      <div className={styles.dots}>
        {[3, 2, 1, 0].map((level) => (
          <div
            key={level}
            className={`${styles.dot} ${fog >= level && level > 0 ? styles.active : ''} ${level === 0 && fog === 0 ? styles.clear : ''}`}
          >
            {level}
          </div>
        ))}
      </div>
      <span className={styles.status}>
        {fog >= 2 ? 'Coyotes can kill' : fog === 1 ? 'Coyotes cannot kill' : 'Clear!'}
      </span>
    </div>
  );
}
