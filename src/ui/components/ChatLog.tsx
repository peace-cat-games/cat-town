import { useEffect, useRef } from 'react';
import type { ChatMessage } from '../../engine/types.js';
import styles from './ChatLog.module.css';

interface ChatLogProps {
  messages: ChatMessage[];
  currentRound: number;
}

export function ChatLog({ messages, currentRound }: ChatLogProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const roundMessages = messages.filter((m) => m.round === currentRound);

  return (
    <div className={styles.log}>
      <h3 className={styles.heading}>Discussion</h3>
      <div className={styles.messages}>
        {roundMessages.length === 0 && (
          <p className={styles.empty}>No messages this round yet.</p>
        )}
        {roundMessages.map((msg, i) => (
          <div key={i} className={styles.message}>
            <span className={styles.name}>{msg.playerName}</span>
            <span className={styles.text}>{msg.text}</span>
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
}
