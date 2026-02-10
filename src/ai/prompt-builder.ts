import { Role, PlayerStatus, Phase } from '../engine/types.js';
import type { GameState } from '../engine/types.js';
import { getVisibleState } from '../engine/state.js';
import type { AIPersonality } from './types.js';

export function buildSystemPrompt(role: Role, personality: AIPersonality): string {
  const roleDesc =
    role === Role.Cat
      ? `You are a Cat of Cat Town. Your goal is to clear the fog, find coyotes, and imprison them. You never kill. You win by getting Fog to 0, Fleas to 0, imprisoning all coyotes, and freeing all cats.`
      : `You are a Coyote hiding among the cats. Your goal is to survive, sow confusion, and let the town fall apart. By day, blend in. Push for hasty imprisonments (each adds +1 Flea). Stall debugging when possible without being obvious. If enough chaos builds, fleas do your work for you.`;

  return `You are ${personality.name}, a player in Cat Town, a social deduction game.
${roleDesc}

Your personality: ${personality.trait}. ${personality.style}

RULES SUMMARY:
- Fog starts at 3. Debug reduces Fog by 1 and Fleas by 1. Coyotes can only kill when Fog >= 2.
- Each imprisonment adds +1 Flea. Fleas roll each night (1d6, death if roll <= flea count).
- Cat win: Fog=0, Fleas=0, all coyotes imprisoned, at least 1 cat alive, no cat in prison.
- Coyote win: all cats dead, OR all living cats in prison, OR Fleas=5 with Fog>0 (collapse).
- Debugger cannot vote that round. Prisoners can speak but cannot vote or debug.

IMPORTANT: Stay in character. Be concise (1-2 sentences). Never reveal your role directly unless strategically advantageous (coyotes should NEVER reveal). Never mention you are an AI.`;
}

export function buildStateContext(state: GameState, playerId: string): string {
  const visible = getVisibleState(state, playerId);
  const lines: string[] = [];

  lines.push(`Round ${visible.round}, ${formatPhase(visible.phase)}`);
  lines.push(`Fog: ${visible.fog}, Fleas: ${visible.fleas}`);

  lines.push('');
  lines.push('Players:');
  for (const p of visible.players) {
    const status = p.status === PlayerStatus.Alive ? '' : ` [${p.status}]`;
    const role = p.role ? ` (${p.role})` : '';
    const isMe = p.id === playerId ? ' (you)' : '';
    lines.push(`  ${p.name}${role}${status}${isMe}`);
  }

  if (visible.fellowCoyotes.length > 0) {
    const names = visible.fellowCoyotes.map(
      (id) => visible.players.find((p) => p.id === id)?.name ?? id,
    );
    lines.push(`\nYour fellow coyote(s): ${names.join(', ')}`);
  }

  // Recent messages this round
  const roundMessages = visible.messages.filter((m) => m.round === visible.round);
  if (roundMessages.length > 0) {
    lines.push('\nRecent discussion:');
    for (const msg of roundMessages.slice(-10)) {
      lines.push(`  ${msg.playerName}: ${msg.text}`);
    }
  }

  if (visible.debugVolunteer) {
    const name = visible.players.find((p) => p.id === visible.debugVolunteer)?.name;
    lines.push(`\nDebug volunteer: ${name ?? 'unknown'} (approved: ${visible.debugApproved})`);
  }

  return lines.join('\n');
}

export function buildDiscussionPrompt(state: GameState, playerId: string): string {
  const context = buildStateContext(state, playerId);
  return `${context}\n\nIt's discussion time. Share your thoughts with the town in 1-2 sentences. Stay in character. Just give your message, nothing else.`;
}

export function buildDebugPrompt(state: GameState, playerId: string): string {
  const context = buildStateContext(state, playerId);
  return `${context}\n\nWould you like to volunteer to debug? Debug reduces Fog by 1 and Fleas by 1, but the debugger cannot vote this round. Reply with exactly "yes" or "no".`;
}

export function buildVotePrompt(state: GameState, playerId: string): string {
  const context = buildStateContext(state, playerId);
  const alive = state.players.filter(
    (p) => p.status === PlayerStatus.Alive && p.id !== playerId,
  );
  const imprisoned = state.players.filter((p) => p.status === PlayerStatus.Imprisoned);

  let options = 'Your voting options:\n';
  if (alive.length > 0) {
    options += `  IMPRISON: ${alive.map((p) => p.name).join(', ')}\n`;
  }
  if (imprisoned.length > 0) {
    options += `  RELEASE: ${imprisoned.map((p) => p.name).join(', ')}\n`;
  }
  options += '  NO_ACTION\n';

  return `${context}\n\n${options}\nChoose your vote. Reply with exactly one of: "IMPRISON <name>", "RELEASE <name>", or "NO_ACTION".`;
}

export function buildCoyoteTargetPrompt(state: GameState, playerId: string): string {
  const context = buildStateContext(state, playerId);
  const targets = state.players.filter(
    (p) => p.role === Role.Cat && p.status === PlayerStatus.Alive,
  );

  if (targets.length === 0) {
    return `${context}\n\nNo valid targets tonight. Reply "PASS".`;
  }

  return `${context}\n\nIt's night. You may choose one cat to eliminate. Available targets: ${targets.map((p) => p.name).join(', ')}. Reply with exactly the target's name, or "PASS" to not kill tonight.`;
}

function formatPhase(phase: Phase): string {
  switch (phase) {
    case Phase.DayDiscussion: return 'Day Discussion';
    case Phase.DayDebug: return 'Day Debug';
    case Phase.DayVote: return 'Day Vote';
    case Phase.NightCoyoteAction: return 'Night';
    default: return phase;
  }
}
