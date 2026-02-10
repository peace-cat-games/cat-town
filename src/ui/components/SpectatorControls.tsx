import styles from './SpectatorControls.module.css';

interface SpectatorControlsProps {
  speed: number;
  onSpeedChange: (speed: number) => void;
  paused: boolean;
  onTogglePause: () => void;
}

export function SpectatorControls({ speed, onSpeedChange, paused, onTogglePause }: SpectatorControlsProps) {
  return (
    <div className={styles.controls}>
      <button onClick={onTogglePause} className={styles.pauseButton}>
        {paused ? 'Resume' : 'Pause'}
      </button>
      <label className={styles.speedLabel}>
        Speed
        <input
          type="range"
          min={500}
          max={5000}
          step={500}
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          className={styles.slider}
        />
        <span className={styles.speedValue}>{(speed / 1000).toFixed(1)}s</span>
      </label>
    </div>
  );
}
