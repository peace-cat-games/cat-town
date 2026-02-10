# Cat Town

A peace-first social deduction game where cats defend their community through discussion, debugging, and careful judgment — never violence.

## How to Play

Cat Town is a social deduction game for 5-10 players. In the web app, you play alongside AI opponents powered by Claude.

**Cats** (town) must clear the fog, find the coyotes, and imprison them.
**Coyotes** (hidden) must outlast the cats through misdirection and chaos.
**Fleas** are not players — they are entropy, the cost of the town's mistakes.

### Win Conditions

**Cats win** when all of these are true:
- Fog = 0 (fully cleared)
- Fleas = 0 (town is clean)
- All coyotes are in prison
- At least one cat is alive
- No cat is in prison

**Coyotes win** when any of these are true:
- All cats are dead
- All living cats are in prison
- Collapse (Fleas = 5 while Fog > 0)

### Round Structure

Each round: **Night** then **Day**

**Night:** Coyotes may kill (if Fog >= 2). Fleas roll for random death.

**Day:** Discussion, optional Debug (Fog -1, Fleas -1), then Vote (imprison, release, or no action).

## Setup

```bash
npm install
npm run dev
```

Open the browser at `http://localhost:5173`.

### Game Modes

- **Play as a cat/coyote** — You are randomly assigned a role and play against AI opponents
- **Spectator** — Watch an all-AI game unfold with speed controls

### API Key

AI opponents are powered by Claude (Anthropic). Enter your API key in the setup screen. The key is stored in `sessionStorage` only — it is never persisted to disk or sent anywhere except the Anthropic API.

Without an API key, the game falls back to a simple random AI.

## Development

```bash
npm run dev        # Start dev server
npm test           # Run tests
npm run typecheck  # Type check
npm run build      # Production build
```

## Architecture

```
src/engine/   — Pure game logic, no React, no AI, fully testable
src/ai/       — Claude API integration, prompt building, AI player class
src/ui/       — React components, hooks, styles
```

## Rules

See [MODERATOR-SCRIPT.md](MODERATOR-SCRIPT.md) for the complete rules and [REFERENCE-SHEET.md](REFERENCE-SHEET.md) for a player-facing summary.

## License

Licensed under [GCOSL v1.0](LICENSE.md)

*Cat Town — A peace-first social deduction game*
