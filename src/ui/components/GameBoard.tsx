import { useCallback, useEffect, useState } from 'react';
import type { GameConfig } from '../../engine/types.js';
import { Phase, PlayerStatus, VoteOption, Role } from '../../engine/types.js';
import { useGameLoop } from '../hooks/useGameLoop.js';
import { useAIPlayers } from '../hooks/useAIPlayers.js';
import { PhaseIndicator } from './PhaseIndicator.js';
import { FogTrack } from './FogTrack.js';
import { FleaTrack } from './FleaTrack.js';
import { PlayerList } from './PlayerList.js';
import { ChatLog } from './ChatLog.js';
import { ChatInput } from './ChatInput.js';
import { ActionPanel } from './ActionPanel.js';
import { TurnTracker } from './TurnTracker.js';
import { SpectatorControls } from './SpectatorControls.js';
import { GameOverModal } from './GameOverModal.js';
import styles from './GameBoard.module.css';

interface GameBoardProps {
  config: GameConfig;
  playerNames: string[];
  apiKey: string;
  onReset: () => void;
}

export function GameBoard({ config, playerNames, apiKey, onReset }: GameBoardProps) {
  const game = useGameLoop(config, playerNames);
  const { state, dispatch, humanPlayerId } = game;
  const isSpectator = humanPlayerId === null;
  const ai = useAIPlayers();

  const [speed, setSpeed] = useState(2000);
  const [paused, setPaused] = useState(false);
  const [aiProcessing, setAiProcessing] = useState(false);
  const [narrative, setNarrative] = useState<string[]>([]);

  const hasApiKey = apiKey.length > 0;

  // Initialize AI players
  useEffect(() => {
    if (!ai.initialized && state.players.length > 0) {
      ai.initPlayers(state, apiKey);
    }
  }, [state.players.length, apiKey, ai, state]);

  const addNarrative = useCallback((text: string) => {
    setNarrative((prev) => [...prev, text]);
  }, []);

  // Auto-advance AI turns
  useEffect(() => {
    if (state.phase === Phase.GameOver || paused) return;

    const needsAI = isSpectator || !isHumanPhase(state.phase, humanPlayerId, state);
    if (!needsAI || aiProcessing) return;

    const timer = setTimeout(async () => {
      setAiProcessing(true);
      try {
        if (hasApiKey) {
          await runClaudeAI(game, state, ai, addNarrative);
        } else {
          runSimpleAI(game, state, addNarrative);
        }
      } finally {
        setAiProcessing(false);
      }
    }, isSpectator ? speed : 500);

    return () => clearTimeout(timer);
  }, [state.phase, state.round, state.currentVotes.size, paused, aiProcessing, isSpectator, speed, humanPlayerId, state, game, addNarrative, hasApiKey, ai]);

  const handleSendMessage = useCallback((text: string) => {
    if (!humanPlayerId) return;
    dispatch({ type: 'discussion_message', playerId: humanPlayerId, text });
  }, [dispatch, humanPlayerId]);

  const handleEndDiscussion = useCallback(() => {
    dispatch({ type: 'end_discussion' });
  }, [dispatch]);

  const handleDebugVolunteer = useCallback(() => {
    if (!humanPlayerId) return;
    dispatch({ type: 'debug_volunteer', playerId: humanPlayerId });
  }, [dispatch, humanPlayerId]);

  const handleDebugVote = useCallback((approved: boolean) => {
    dispatch({ type: 'debug_vote', approved });
  }, [dispatch]);

  const handleCastVote = useCallback((option: VoteOption, target?: string) => {
    if (!humanPlayerId) return;
    dispatch({ type: 'cast_vote', playerId: humanPlayerId, option, target });
  }, [dispatch, humanPlayerId]);

  const isDiscussion = state.phase === Phase.DayDiscussion;
  const canChat = isDiscussion && humanPlayerId !== null
    && state.players.find((p) => p.id === humanPlayerId)?.status !== PlayerStatus.Dead;

  return (
    <div className={styles.board}>
      <header className={styles.header}>
        <h1 className={styles.title}>Cat Town</h1>
        <PhaseIndicator phase={state.phase} round={state.round} />
      </header>

      <div className={styles.tracks}>
        <FogTrack fog={state.fog} />
        <FleaTrack fleas={state.fleas} beginnerMode={config.beginnerMode} />
      </div>

      {isSpectator && (
        <SpectatorControls
          speed={speed}
          onSpeedChange={setSpeed}
          paused={paused}
          onTogglePause={() => setPaused((p) => !p)}
        />
      )}

      <div className={styles.main}>
        <div className={styles.sidebar}>
          <PlayerList
            players={state.players}
            humanPlayerId={humanPlayerId}
            showRoles={state.phase === Phase.GameOver}
          />
        </div>

        <div className={styles.center}>
          {narrative.length > 0 && (
            <div className={styles.narrative}>
              {narrative.slice(-5).map((n, i) => (
                <p key={i} className={styles.narrativeText}>{n}</p>
              ))}
            </div>
          )}

          <ChatLog messages={state.messages} currentRound={state.round} />

          {canChat && (
            <div className={styles.chatActions}>
              <ChatInput onSend={handleSendMessage} disabled={aiProcessing} />
              <button onClick={handleEndDiscussion} className={styles.endDiscussion}>
                End Discussion
              </button>
            </div>
          )}

          {humanPlayerId && (
            <ActionPanel
              state={state}
              humanPlayerId={humanPlayerId}
              onDebugVolunteer={handleDebugVolunteer}
              onDebugVote={handleDebugVote}
              onCastVote={handleCastVote}
              disabled={aiProcessing}
            />
          )}

          {aiProcessing && (
            <div className={styles.aiStatus}>AI is thinking...</div>
          )}
        </div>
      </div>

      <TurnTracker events={state.roundEvents} />

      {state.winner && state.winReason && (
        <GameOverModal
          winner={state.winner}
          reason={state.winReason}
          players={state.players}
          onReset={onReset}
        />
      )}
    </div>
  );
}

function isHumanPhase(
  phase: Phase,
  humanPlayerId: string | null,
  state: import('../../engine/types.js').GameState,
): boolean {
  if (!humanPlayerId) return false;
  const human = state.players.find((p) => p.id === humanPlayerId);
  if (!human || human.status === PlayerStatus.Dead) return false;

  switch (phase) {
    case Phase.DayDiscussion:
      return true;
    case Phase.DayDebug:
      return human.status === PlayerStatus.Alive;
    case Phase.DayVote:
      return human.status === PlayerStatus.Alive && state.debugVolunteer !== humanPlayerId;
    default:
      return false;
  }
}

/** Claude-powered AI turn. */
async function runClaudeAI(
  game: ReturnType<typeof useGameLoop>,
  state: import('../../engine/types.js').GameState,
  ai: ReturnType<typeof useAIPlayers>,
  addNarrative: (text: string) => void,
) {
  const { dispatch } = game;

  switch (state.phase) {
    case Phase.NightCoyoteAction: {
      const target = await ai.runCoyoteNight(state);
      dispatch({ type: 'coyote_kill', targetId: target });
      break;
    }
    case Phase.NightFleaRoll: {
      const dieRoll = Math.floor(Math.random() * 6) + 1;
      const targetRoll = Math.floor(Math.random() * 100);
      dispatch({ type: 'flea_roll', dieRoll, targetRoll });
      break;
    }
    case Phase.NightResolution: {
      dispatch({ type: 'night_resolve' });
      const newState = game.state;
      if (newState.nightDeaths.length > 0) {
        const names = newState.nightDeaths.map(
          (id) => newState.players.find((p) => p.id === id)?.name ?? 'Unknown',
        );
        addNarrative(`The town lost ${names.join(' and ')} in the night.`);
      } else {
        addNarrative('The town rests. No one was lost.');
      }
      break;
    }
    case Phase.DayDiscussion: {
      const messages = await ai.runDiscussion(state);
      for (const msg of messages) {
        dispatch({ type: 'discussion_message', playerId: msg.playerId, text: msg.text });
      }
      // If spectator mode or human is dead, auto-end discussion
      const humanPlayer = state.players.find((p) => p.isHuman);
      if (!humanPlayer || humanPlayer.status === PlayerStatus.Dead) {
        dispatch({ type: 'end_discussion' });
      }
      break;
    }
    case Phase.DayDebug: {
      const result = await ai.runDebug(state);
      dispatch({ type: 'debug_volunteer', playerId: result.volunteerId });
      if (result.volunteerId) {
        dispatch({ type: 'debug_vote', approved: result.approved });
      }
      break;
    }
    case Phase.DayVote: {
      const votes = await ai.runVoting(state);
      for (const vote of votes) {
        dispatch({ type: 'cast_vote', playerId: vote.playerId, option: vote.option, target: vote.target });
      }
      break;
    }
    case Phase.DayVoteResolution: {
      dispatch({ type: 'resolve_vote' });
      break;
    }
  }
}

/** Simple AI fallback (no Claude API). Makes random decisions. */
function runSimpleAI(
  game: ReturnType<typeof useGameLoop>,
  state: import('../../engine/types.js').GameState,
  addNarrative: (text: string) => void,
) {
  const { dispatch } = game;

  switch (state.phase) {
    case Phase.NightCoyoteAction: {
      const freeCoyotes = state.players.filter(
        (p) => p.role === Role.Coyote && p.status === PlayerStatus.Alive,
      );
      if (freeCoyotes.length === 0 || state.fog < 2) {
        dispatch({ type: 'coyote_kill', targetId: null });
        addNarrative('The coyotes cannot act tonight.');
      } else {
        const targets = state.players.filter(
          (p) => p.role === Role.Cat && p.status === PlayerStatus.Alive,
        );
        if (targets.length > 0) {
          const target = targets[Math.floor(Math.random() * targets.length)]!;
          dispatch({ type: 'coyote_kill', targetId: target.id });
        } else {
          dispatch({ type: 'coyote_kill', targetId: null });
        }
      }
      break;
    }
    case Phase.NightFleaRoll: {
      const dieRoll = Math.floor(Math.random() * 6) + 1;
      const targetRoll = Math.floor(Math.random() * 100);
      dispatch({ type: 'flea_roll', dieRoll, targetRoll });
      break;
    }
    case Phase.NightResolution: {
      dispatch({ type: 'night_resolve' });
      const newState = game.state;
      if (newState.nightDeaths.length > 0) {
        const names = newState.nightDeaths.map(
          (id) => newState.players.find((p) => p.id === id)?.name ?? 'Unknown',
        );
        addNarrative(`The town lost ${names.join(' and ')} in the night.`);
      } else {
        addNarrative('The town rests. No one was lost.');
      }
      break;
    }
    case Phase.DayDiscussion: {
      const speakers = state.players.filter(
        (p) => p.status !== PlayerStatus.Dead && !p.isHuman,
      );
      const speaker = speakers[Math.floor(Math.random() * speakers.length)];
      if (speaker) {
        const messages = [
          "I think we should focus on debugging.",
          "Someone seems suspicious...",
          "We need to be careful with imprisonments.",
          "The fog is our biggest threat right now.",
          "I trust most of you, but not everyone.",
          "Let's think about who hasn't spoken much.",
          "We should debug to reduce the flea risk.",
          "I'm a cat, I promise!",
        ];
        dispatch({
          type: 'discussion_message',
          playerId: speaker.id,
          text: messages[Math.floor(Math.random() * messages.length)]!,
        });
      }
      dispatch({ type: 'end_discussion' });
      break;
    }
    case Phase.DayDebug: {
      const eligible = state.players.filter(
        (p) => p.status === PlayerStatus.Alive && !p.isHuman,
      );
      if (eligible.length > 0 && Math.random() < 0.6) {
        const volunteer = eligible[Math.floor(Math.random() * eligible.length)]!;
        dispatch({ type: 'debug_volunteer', playerId: volunteer.id });
        dispatch({ type: 'debug_vote', approved: true });
      } else {
        dispatch({ type: 'debug_volunteer', playerId: null });
      }
      break;
    }
    case Phase.DayVote: {
      const voters = state.players.filter(
        (p) => p.status === PlayerStatus.Alive && p.id !== state.debugVolunteer,
      );
      const targets = state.players.filter(
        (p) => p.status === PlayerStatus.Alive,
      );

      for (const voter of voters) {
        if (voter.isHuman) continue;
        if (Math.random() < 0.4 && targets.length > 0) {
          const target = targets[Math.floor(Math.random() * targets.length)]!;
          if (target.id !== voter.id) {
            dispatch({ type: 'cast_vote', playerId: voter.id, option: VoteOption.Imprison, target: target.id });
            continue;
          }
        }
        dispatch({ type: 'cast_vote', playerId: voter.id, option: VoteOption.NoAction });
      }
      break;
    }
    case Phase.DayVoteResolution: {
      dispatch({ type: 'resolve_vote' });
      break;
    }
  }
}
