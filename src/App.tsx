import { useState } from 'react';
import { GameSetup } from './ui/components/GameSetup.js';
import { GameBoard } from './ui/components/GameBoard.js';
import type { GameConfig } from './engine/types.js';
import styles from './App.module.css';

export function App() {
  const [gameConfig, setGameConfig] = useState<{
    config: GameConfig;
    playerNames: string[];
    apiKey: string;
  } | null>(null);

  if (!gameConfig) {
    return (
      <div className={styles.app}>
        <GameSetup onStart={(config, playerNames, apiKey) => setGameConfig({ config, playerNames, apiKey })} />
      </div>
    );
  }

  return (
    <div className={styles.app}>
      <GameBoard
        config={gameConfig.config}
        playerNames={gameConfig.playerNames}
        apiKey={gameConfig.apiKey}
        onReset={() => setGameConfig(null)}
      />
    </div>
  );
}
