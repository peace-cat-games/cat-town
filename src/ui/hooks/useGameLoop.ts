import { useState, useCallback, useRef } from 'react';
import { CatTownEngine } from '../../engine/engine.js';
import type { GameState, GameConfig, GameAction } from '../../engine/types.js';
import { Phase, VoteOption } from '../../engine/types.js';

export interface GameLoop {
  state: GameState;
  dispatch: (action: GameAction) => void;
  isAITurn: boolean;
  humanPlayerId: string | null;
  /** Process a complete AI-driven night phase. */
  runAINight: (
    coyoteDecide: (state: GameState) => Promise<string | null>,
    rng: () => number,
  ) => Promise<void>;
  /** Process AI discussion messages. */
  runAIDiscussion: (
    generateMessages: (state: GameState) => Promise<Array<{ playerId: string; text: string }>>,
  ) => Promise<void>;
  /** Process AI debug decision. */
  runAIDebug: (
    decideDebug: (state: GameState) => Promise<{ volunteerId: string | null; approved: boolean }>,
  ) => Promise<void>;
  /** Process AI voting. */
  runAIVoting: (
    decideVotes: (state: GameState) => Promise<Array<{ playerId: string; option: VoteOption; target?: string }>>,
  ) => Promise<void>;
}

export function useGameLoop(config: GameConfig, playerNames: string[]): GameLoop {
  const engineRef = useRef<CatTownEngine | null>(null);

  if (!engineRef.current) {
    engineRef.current = CatTownEngine.newGame(
      config.playerCount,
      playerNames,
      config.humanPlayerIndex,
      config.beginnerMode,
    );
  }

  const [state, setState] = useState<GameState>(() => engineRef.current!.getState());
  const [isAITurn, setIsAITurn] = useState(false);

  const humanPlayerId = config.humanPlayerIndex !== null
    ? `player_${config.humanPlayerIndex}`
    : null;

  const dispatch = useCallback((action: GameAction) => {
    const newState = engineRef.current!.dispatch(action);
    setState(newState);
    return newState;
  }, []);

  const runAINight = useCallback(async (
    coyoteDecide: (state: GameState) => Promise<string | null>,
    rng: () => number,
  ) => {
    setIsAITurn(true);
    try {
      const s = engineRef.current!.getState();
      if (s.phase !== Phase.NightCoyoteAction) return;

      const target = await coyoteDecide(s);
      let newState = engineRef.current!.dispatch({ type: 'coyote_kill', targetId: target });
      setState(newState);

      if (newState.phase === Phase.NightFleaRoll) {
        const dieRoll = Math.floor(rng() * 6) + 1;
        const targetRoll = Math.floor(rng() * 100);
        newState = engineRef.current!.dispatch({ type: 'flea_roll', dieRoll, targetRoll });
        setState(newState);
      }

      if (newState.phase === Phase.NightResolution) {
        newState = engineRef.current!.dispatch({ type: 'night_resolve' });
        setState(newState);
      }
    } finally {
      setIsAITurn(false);
    }
  }, []);

  const runAIDiscussion = useCallback(async (
    generateMessages: (state: GameState) => Promise<Array<{ playerId: string; text: string }>>,
  ) => {
    setIsAITurn(true);
    try {
      const s = engineRef.current!.getState();
      if (s.phase !== Phase.DayDiscussion) return;

      const messages = await generateMessages(s);
      let newState = s;
      for (const msg of messages) {
        newState = engineRef.current!.dispatch({
          type: 'discussion_message',
          playerId: msg.playerId,
          text: msg.text,
        });
        setState(newState);
      }
    } finally {
      setIsAITurn(false);
    }
  }, []);

  const runAIDebug = useCallback(async (
    decideDebug: (state: GameState) => Promise<{ volunteerId: string | null; approved: boolean }>,
  ) => {
    setIsAITurn(true);
    try {
      const s = engineRef.current!.getState();
      if (s.phase !== Phase.DayDebug) return;

      const decision = await decideDebug(s);
      let newState = engineRef.current!.dispatch({
        type: 'debug_volunteer',
        playerId: decision.volunteerId,
      });
      setState(newState);

      if (decision.volunteerId && newState.phase === Phase.DayDebug) {
        newState = engineRef.current!.dispatch({
          type: 'debug_vote',
          approved: decision.approved,
        });
        setState(newState);
      }
    } finally {
      setIsAITurn(false);
    }
  }, []);

  const runAIVoting = useCallback(async (
    decideVotes: (state: GameState) => Promise<Array<{ playerId: string; option: VoteOption; target?: string }>>,
  ) => {
    setIsAITurn(true);
    try {
      const s = engineRef.current!.getState();
      if (s.phase !== Phase.DayVote) return;

      const votes = await decideVotes(s);
      let newState = s;
      for (const vote of votes) {
        newState = engineRef.current!.dispatch({
          type: 'cast_vote',
          playerId: vote.playerId,
          option: vote.option,
          target: vote.target,
        });
        setState(newState);
      }

      if (newState.phase === Phase.DayVoteResolution) {
        newState = engineRef.current!.dispatch({ type: 'resolve_vote' });
        setState(newState);
      }
    } finally {
      setIsAITurn(false);
    }
  }, []);

  return {
    state,
    dispatch,
    isAITurn,
    humanPlayerId,
    runAINight,
    runAIDiscussion,
    runAIDebug,
    runAIVoting,
  };
}
