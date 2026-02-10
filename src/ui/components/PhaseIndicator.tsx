import { Phase } from '../../engine/types.js';
import styles from './PhaseIndicator.module.css';

const PHASE_LABELS: Record<Phase, string> = {
  [Phase.Setup]: 'Setup',
  [Phase.NightCoyoteAction]: 'Night — Coyotes Act',
  [Phase.NightFleaRoll]: 'Night — Flea Roll',
  [Phase.NightResolution]: 'Night — Resolution',
  [Phase.DayDiscussion]: 'Day — Discussion',
  [Phase.DayDebug]: 'Day — Debug',
  [Phase.DayVote]: 'Day — Vote',
  [Phase.DayVoteResolution]: 'Day — Vote Resolution',
  [Phase.GameOver]: 'Game Over',
};

interface PhaseIndicatorProps {
  phase: Phase;
  round: number;
}

export function PhaseIndicator({ phase, round }: PhaseIndicatorProps) {
  const isNight = phase.startsWith('night');
  return (
    <div className={`${styles.indicator} ${isNight ? styles.night : styles.day}`}>
      <span className={styles.round}>Round {round}</span>
      <span className={styles.phase}>{PHASE_LABELS[phase]}</span>
    </div>
  );
}
