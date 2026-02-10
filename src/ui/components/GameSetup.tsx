import { useState } from 'react';
import type { GameConfig } from '../../engine/types.js';
import { ROLE_DISTRIBUTION } from '../../engine/constants.js';
import styles from './GameSetup.module.css';

const DEFAULT_NAMES = [
  'Whiskers', 'Mittens', 'Shadow', 'Patches', 'Luna',
  'Felix', 'Ginger', 'Smokey', 'Cleo', 'Oliver',
];

interface GameSetupProps {
  onStart: (config: GameConfig, playerNames: string[], apiKey: string) => void;
}

export function GameSetup({ onStart }: GameSetupProps) {
  const [playerCount, setPlayerCount] = useState(6);
  const [beginnerMode, setBeginnerMode] = useState(false);
  const [mode, setMode] = useState<'player' | 'spectator'>('player');
  const [apiKey, setApiKey] = useState(() => sessionStorage.getItem('ct_api_key') ?? '');
  const [playerName, setPlayerName] = useState('You');

  const dist = ROLE_DISTRIBUTION[playerCount];
  const cats = dist?.[0] ?? 0;
  const coyotes = dist?.[1] ?? 0;

  function handleStart() {
    if (apiKey) {
      sessionStorage.setItem('ct_api_key', apiKey);
    }

    const humanIndex = mode === 'player' ? 0 : null;
    const names = mode === 'player'
      ? [playerName, ...DEFAULT_NAMES.slice(0, playerCount - 1)]
      : DEFAULT_NAMES.slice(0, playerCount);

    const config: GameConfig = {
      playerCount,
      beginnerMode,
      humanPlayerIndex: humanIndex,
    };

    onStart(config, names, apiKey);
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Cat Town</h1>
      <p className={styles.subtitle}>A peace-first social deduction game</p>

      <div className={styles.form}>
        <label className={styles.label}>
          Players
          <select
            value={playerCount}
            onChange={(e) => setPlayerCount(Number(e.target.value))}
            className={styles.select}
          >
            {Object.keys(ROLE_DISTRIBUTION).map((n) => (
              <option key={n} value={n}>{n} players</option>
            ))}
          </select>
          <span className={styles.hint}>{cats} cats, {coyotes} coyotes</span>
        </label>

        <label className={styles.label}>
          Mode
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as 'player' | 'spectator')}
            className={styles.select}
          >
            <option value="player">Play as a cat/coyote</option>
            <option value="spectator">Watch AI play (spectator)</option>
          </select>
        </label>

        {mode === 'player' && (
          <label className={styles.label}>
            Your Name
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              className={styles.input}
              maxLength={20}
            />
          </label>
        )}

        <label className={styles.label}>
          Claude API Key
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-ant-..."
            className={styles.input}
          />
          <span className={styles.hint}>Stored in session only, never persisted</span>
        </label>

        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={beginnerMode}
            onChange={(e) => setBeginnerMode(e.target.checked)}
          />
          Beginner mode (no fleas)
        </label>

        <button
          onClick={handleStart}
          className={styles.startButton}
          disabled={!apiKey && mode !== 'spectator'}
        >
          Start Game
        </button>

        {!apiKey && mode === 'player' && (
          <p className={styles.warning}>API key required for AI opponents</p>
        )}
      </div>
    </div>
  );
}
