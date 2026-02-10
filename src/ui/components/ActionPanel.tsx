import { useState } from 'react';
import { Phase, PlayerStatus, VoteOption } from '../../engine/types.js';
import type { GameState } from '../../engine/types.js';
import styles from './ActionPanel.module.css';

interface ActionPanelProps {
  state: GameState;
  humanPlayerId: string;
  onDebugVolunteer: () => void;
  onDebugVote: (approved: boolean) => void;
  onCastVote: (option: VoteOption, target?: string) => void;
  disabled: boolean;
}

export function ActionPanel({
  state,
  humanPlayerId,
  onDebugVolunteer,
  onDebugVote,
  onCastVote,
  disabled,
}: ActionPanelProps) {
  const [selectedTarget, setSelectedTarget] = useState<string>('');

  const humanPlayer = state.players.find((p) => p.id === humanPlayerId);
  if (!humanPlayer || humanPlayer.status === PlayerStatus.Dead) return null;

  const isImprisoned = humanPlayer.status === PlayerStatus.Imprisoned;
  const isDebugger = state.debugVolunteer === humanPlayerId;

  // Debug phase — volunteer or vote
  if (state.phase === Phase.DayDebug && !isImprisoned) {
    if (state.debugVolunteer === null) {
      return (
        <div className={styles.panel}>
          <p className={styles.prompt}>Would you like to volunteer to debug?</p>
          <div className={styles.buttons}>
            <button onClick={onDebugVolunteer} disabled={disabled} className={styles.primary}>
              Volunteer to Debug
            </button>
          </div>
        </div>
      );
    }
    if (state.debugVolunteer === humanPlayerId) {
      return (
        <div className={styles.panel}>
          <p className={styles.prompt}>You volunteered. Waiting for vote...</p>
        </div>
      );
    }
    return (
      <div className={styles.panel}>
        <p className={styles.prompt}>
          {state.players.find((p) => p.id === state.debugVolunteer)?.name} wants to debug. Approve?
        </p>
        <div className={styles.buttons}>
          <button onClick={() => onDebugVote(true)} disabled={disabled} className={styles.primary}>
            Approve
          </button>
          <button onClick={() => onDebugVote(false)} disabled={disabled} className={styles.secondary}>
            Reject
          </button>
        </div>
      </div>
    );
  }

  // Vote phase
  if (state.phase === Phase.DayVote && !isImprisoned && !isDebugger) {
    const aliveTargets = state.players.filter(
      (p) => p.status === PlayerStatus.Alive && p.id !== humanPlayerId,
    );
    const prisonTargets = state.players.filter(
      (p) => p.status === PlayerStatus.Imprisoned,
    );

    return (
      <div className={styles.panel}>
        <p className={styles.prompt}>Cast your vote:</p>
        <div className={styles.voteSection}>
          <div className={styles.voteGroup}>
            <label className={styles.voteLabel}>Target:</label>
            <select
              value={selectedTarget}
              onChange={(e) => setSelectedTarget(e.target.value)}
              className={styles.select}
            >
              <option value="">Choose...</option>
              <optgroup label="Imprison">
                {aliveTargets.map((p) => (
                  <option key={`imp_${p.id}`} value={`imprison:${p.id}`}>{p.name}</option>
                ))}
              </optgroup>
              {prisonTargets.length > 0 && (
                <optgroup label="Release">
                  {prisonTargets.map((p) => (
                    <option key={`rel_${p.id}`} value={`release:${p.id}`}>{p.name}</option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>
          <div className={styles.buttons}>
            <button
              onClick={() => {
                if (!selectedTarget) return;
                const [action, targetId] = selectedTarget.split(':');
                onCastVote(
                  action === 'imprison' ? VoteOption.Imprison : VoteOption.Release,
                  targetId,
                );
              }}
              disabled={disabled || !selectedTarget}
              className={styles.primary}
            >
              Vote
            </button>
            <button
              onClick={() => onCastVote(VoteOption.NoAction)}
              disabled={disabled}
              className={styles.secondary}
            >
              No Action
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
