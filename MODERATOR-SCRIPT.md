# Cat Town — Moderator Script (v1.2)

A complete guide for running Cat Town. Read this before your first game.
Print one copy for the moderator. Players do not need this document.

---

## Your Role as Moderator

You are **not** a player. You manage the flow of the game, track the state,
enforce the rules, and narrate events. You know everyone's role. You are
neutral — you do not hint, nudge, or editorialize.

**You will need:**
- Role cards (1 per player)
- Fog tracker (token or card, values 3/2/1/0)
- Flea tracker (token or card, values 0-5)
- 1d6 (one six-sided die)
- A list of player names (for random selection)
- A way to mark prisoners (token, card, or designated seat)
- Optional: a timer for discussion (3-5 minutes recommended)

---

## Pre-Game Setup

### Step 1: Determine Roles

| Players | Cats | Coyotes |
|---------|------|---------|
| 5       | 4    | 1       |
| 6       | 4    | 2       |
| 7       | 5    | 2       |
| 8       | 5-6  | 2       |
| 9       | 6    | 3       |
| 10      | 7    | 3       |

Shuffle the role cards. Deal one face-down to each player.

### Step 2: Set Initial State

Write these down where you can see them. Players should also see the tracks.

```
Fog:        [3]         (High — coyotes can kill)
Fleas:      [1]
Prison:     (empty)
Round:      1
```

### Step 3: Player Instructions

Read aloud:

> "Welcome to Cat Town."
>
> "Each of you has received a role card. Look at it secretly. Do not
> show it to anyone."
>
> "There are two roles in this game: Cats and Coyotes."
>
> "Cats are the town. Your job is to clear the fog, find the coyotes,
> and imprison them — without making too many mistakes along the way."
>
> "Coyotes are hiding among the cats. Your job is to survive, sow
> confusion, and let the town fall apart."
>
> "There is a third force: Fleas. Fleas are not players. They are
> entropy — the cost of the town's mistakes. Every imprisonment adds
> a flea. Every night, fleas roll for a random death. The more fleas,
> the worse the odds."
>
> "Cats never kill. Coyotes kill at night, but only when the fog is
> thick. Fleas kill randomly."
>
> "Prison is not death. Prisoners can still speak during the day,
> but they cannot vote or debug. A prisoner can always be released
> by vote."

### Step 4: Design Laws

Read aloud, once, slowly:

> "Before we begin, the four laws of Cat Town:"
>
> *"Debugging reveals predators."*
>
> *"Enforcement without clarity fails."*
>
> *"Clarity without enforcement fails."*
>
> *"Cats win by restraint and truth."*

### Step 5: Begin

> "Town, close your eyes. We begin with the first night."

Proceed to **Night Phase — Round 1**.

---

## Round Script

Each round follows this exact order. Do not skip or rearrange steps.

```
ROUND [N]
  |
  +-- NIGHT
  |     +-- 1. Coyote Wake
  |     +-- 2. Coyote Action (if Fog >= 2)
  |     +-- 3. Coyote Sleep
  |     +-- 4. Flea Roll
  |     +-- 5. Night Resolution
  |     +-- 6. Dawn Announcement
  |
  +-- DAY
  |     +-- 1. State Report
  |     +-- 2. Discussion
  |     +-- 3. Debug Opportunity
  |     +-- 4. Vote
  |     +-- 5. Vote Resolution
  |     +-- 6. Win Check
  |
  +-- (next round)
```

---

## Night Phase

### N1. Coyote Wake

> "Town, close your eyes."

Wait until all eyes are closed. Confirm by scanning the room.

> "Coyotes, open your eyes."

Wait for coyotes to make eye contact with each other and with you.

### N2. Coyote Action

**If Fog >= 2:**

> "The fog is thick. You may choose one player to remove from the town.
> Point to your target. You must agree."

- Coyotes point silently. If they agree on a target, note the name.
- If they cannot agree (or choose not to act), no one is killed.
- Coyotes may only target **non-imprisoned players**.
- Coyotes may only target **cats** (you know the roles — reject an invalid target with a silent head shake).

**If Fog <= 1:**

> "The fog has thinned. You may not hunt tonight. You may look at
> each other. That is all."

### N3. Coyote Sleep

> "Coyotes, close your eyes."

Wait until their eyes are closed.

### N4. Flea Roll

Do this **silently**. Do not announce the roll until dawn.

1. Check the current Flea count.
2. If Fleas = 0, skip this step (no roll needed).
3. Roll 1d6.
4. **If the roll is less than or equal to the Flea count**, a random player dies:
   - Write down the names of all **living, non-imprisoned** players.
   - Assign each a number.
   - Roll again (or use another random method) to select the victim.
   - This can hit **anyone** — cat or coyote.
5. **If the roll is greater than the Flea count**, no one dies from fleas.

Record the result. Do not announce yet.

### N5. Night Resolution

Compile the night's events. Possible outcomes:

| Coyote Kill | Flea Death | Announcement |
|-------------|------------|--------------|
| None        | None       | "The town rests. No one was lost." |
| Yes         | None       | "The town lost [name] in the night." |
| None        | Yes        | "The town lost [name] in the night." |
| Yes         | Yes (different) | "The town lost [name] and [name] in the night." |
| Yes         | Yes (same) | "The town lost [name] in the night." (one death, not two) |

**Important:** If a coyote kill and a flea death target the **same** player,
that player dies once. Do not announce it as two events.

### N6. Dawn Announcement

> "Town, open your eyes."

Pause. Then:

> "[Announcement from N5]"

If anyone died:

> "[Name], you have been lost. Please reveal your role card and
> step back from the table. You may observe but may no longer
> speak or participate."

**Do not reveal roles of the dead beyond the card reveal.** Do not say
whether the death was from coyotes or fleas. The town must reason
about this.

**Check for coyote win:** If all cats are now dead, or all living cats
are imprisoned, announce the coyote victory (see End of Game).

---

## Day Phase

### D1. State Report

Announce the current state of the town. Always. Every round.

> "It is Day [N]."
>
> "Fog is at [X]." *(If 0: "The fog is clear.")*
>
> "Fleas are at [Y]."
>
> "In prison: [names, or 'no one']."
>
> "[Z] players remain."

### D2. Discussion

> "Discussion is open."

- All living players may speak, **including prisoners**.
- Prisoners may argue, accuse, defend — but they cannot vote or debug.
- Set a timer if desired (3-5 minutes recommended, longer for 9-10 players).
- Do **not** intervene in discussion unless a rule is being broken.

When discussion winds down, or the timer runs out:

> "Discussion is closing. We move to debugging."

### D3. Debug Opportunity

> "Would anyone like to debug? Raise your hand."

**If no one volunteers:**

> "No one debugs. We move to the vote."

Proceed to D4.

**If one player volunteers:**

> "[Name] volunteers to debug. All in favor, raise your hand."

- Count hands. **Only living, non-imprisoned players may vote.**
- The volunteer **does** count toward the majority.
- **Majority required** (more than half of eligible voters).

**If approved:**

> "Debug succeeds."

Update tracks:
- Fog = Fog - 1 (minimum 0)
- Fleas = Fleas - 1 (minimum 0)

> "Fog is now [X]. Fleas are now [Y]."
>
> "[Name], you have debugged. You may not vote this round."

**If rejected:**

> "Debug fails. We move to the vote."

**If multiple players volunteer:**

> "Only one player may debug per round. [First volunteer], you have
> priority. Do you still wish to debug?"

If they decline, offer to the next volunteer. If none proceed, move to D4.

**Edge cases:**
- A **prisoner** may not volunteer to debug.
- If **only one non-imprisoned player** remains, they may debug but there
  will be no one to vote (they forgo their vote by debugging). Announce
  this clearly before they decide.

### D4. Vote

> "Time to vote. You have three choices:"
>
> "One: imprison a player. Name your target."
>
> "Two: release a prisoner." *(Only say this if the prison is not empty.)*
>
> "Three: take no action."

**Voting procedure:**

1. Players may nominate targets or actions openly.
2. Once nominations are made, call for a final vote.

> "All in favor of imprisoning [name], raise your hand."
> "All in favor of releasing [name], raise your hand."
> "All in favor of no action, raise your hand."

- **Only living, non-imprisoned players may vote.**
- The **debugger of this round may not vote** (remind them if needed).
- **Majority required** — more than half of eligible voters.
- If no option reaches majority, the result is **no action**.
- If there is a tie between two options, the result is **no action**.

### D5. Vote Resolution

**If the vote is "No action" (or no majority reached):**

> "The town takes no action."

**If the vote is "Imprison [name]":**

> "[Name], you are imprisoned. Please move to the prison area.
> You may still speak, but you may not vote or debug."

Update Fleas:
- Fleas = Fleas + 1

> "Fleas increase by 1. Fleas are now [Y]."

**Check for collapse:** If Fleas = 5 and Fog > 0, coyotes win immediately
(see End of Game).

Do **not** reveal the imprisoned player's role. They remain hidden.

**If the vote is "Release [name]":**

> "[Name], you are released. Welcome back to the town."

No Flea change. No penalty.

### D6. Win Check

After the vote resolves, check all win conditions:

**Cat win — all must be true:**
- [ ] Fog = 0
- [ ] Fleas = 0
- [ ] All coyotes are in prison
- [ ] At least one cat is alive
- [ ] No cat is in prison

**Coyote win — any one is true:**
- [ ] All cats are dead
- [ ] All living cats are in prison
- [ ] Fleas = 5 and Fog > 0 (collapse)

If neither side has won, proceed to the next Night Phase.

> "Night falls. Round [N+1] begins."

---

## End of Game

### Cat Victory

> "The fog has cleared. The fleas are gone. The coyotes are found.
> Cat Town stands."
>
> "Cats win."

Ask all players to reveal their roles. Discuss the game.

### Coyote Victory (all cats dead)

> "The last cat has fallen. The town is empty."
>
> "Coyotes win."

### Coyote Victory (all living cats imprisoned)

> "Every living cat sits in prison. There is no one left to
> maintain the town."
>
> "Coyotes win."

### Coyote Victory (collapse)

> "The fleas have overwhelmed Cat Town. The neglect is total.
> The town collapses."
>
> "Coyotes win."

### After Every Game

> "Let's talk about what happened."

Encourage a short debrief. Good questions:
- "When did you first suspect [coyote]?"
- "What made you trust [player]?"
- "Was there a moment where the town almost fell apart?"
- "Did the Flea pressure change how you voted?"

---

## Moderator Tracking Sheet

Copy this and fill in each round:

```
ROUND | FOG | FLEAS | DEBUG BY | VOTE ACTION     | COYOTE KILL | FLEA ROLL | FLEA DEATH | NOTES
------+-----+-------+----------+-----------------+-------------+-----------+------------+------
  1   |  3  |   1   |          |                 |             |           |            |
  2   |     |       |          |                 |             |           |            |
  3   |     |       |          |                 |             |           |            |
  4   |     |       |          |                 |             |           |            |
  5   |     |       |          |                 |             |           |            |
  6   |     |       |          |                 |             |           |            |
  7   |     |       |          |                 |             |           |            |
  8   |     |       |          |                 |             |           |            |
  9   |     |       |          |                 |             |           |            |
 10   |     |       |          |                 |             |           |            |
```

---

## Quick-Reference: Common Situations

### "Can a coyote volunteer to debug?"
Yes. Coyotes are hidden — they can do anything cats can do during the day.
Debug still works normally (Fog -1, Fleas -1). This is by design: coyotes
can appear helpful.

### "A coyote was killed by fleas. What happens?"
Announce the death like any other. The player reveals their coyote card.
There is now one fewer coyote to imprison. Adjust your win condition
tracking accordingly — cats need all **living** coyotes in prison.

### "All coyotes are dead from fleas. Do cats win?"
Only if Fog = 0, Fleas = 0, and no cat is in prison. Dead coyotes
satisfy the "all coyotes imprisoned" condition (they are no longer a
threat), but cats must still clear the fog, eliminate all fleas, and
free any imprisoned cats.

### "Can cats imprison a dead player?"
No. Dead players are out of the game.

### "Can the town vote to imprison the same person twice?"
A player already in prison cannot be imprisoned again. They can be
released and then re-imprisoned in a later round (at +1 Flea cost each time).

### "A prisoner claims to be a cat and demands release."
This is expected. The town must decide whether to believe them.
Do not confirm or deny any claims as moderator.

### "What if Fog is already 0 and someone debugs?"
Fog stays at 0. Fleas still decrease by 1. The debug is not wasted.
This is often necessary — cats must reach Fleas = 0 to win, so extra
debug rounds after Fog clears are the cost of earlier mistakes.

### "What if Fleas are at 0 and someone debugs?"
Fleas stay at 0. Fog still decreases by 1. The debug is not wasted.

### "Do dead players reveal their roles?"
Yes, immediately upon death. This is the only time roles are revealed
during the game.

### "Can the town discuss during the night?"
No. Eyes closed, silence.

### "What if a coyote is in prison? Can they still participate in the night kill?"
No. Imprisoned coyotes cannot act at night. Only free coyotes wake up.
If all coyotes are imprisoned, skip the coyote action at night entirely.

---

## Beginner Mode Adjustments

If running Beginner Mode (no Fleas), make these changes:

- **Skip** the Flea tracker entirely. Do not set it up.
- **Skip** step N4 (Flea Roll) every night.
- **Do not** add +1 Flea on imprisonment (there is no Flea track).
- **Collapse** does not apply. Instead, use a **round limit** equal to
  the player count. If cats have not won by end of Round N, coyotes win.
- **Night deaths** come only from coyotes.
- Everything else stays the same.

Read this to players instead of the standard Flea explanation:

> "In this introductory game, there are no fleas. The only danger at night
> comes from coyotes. You have [N] rounds to clear the fog and imprison
> all coyotes. If time runs out, the coyotes win."

---

*Cat Town v1.2 | Licensed under [GCOSL v1.0](LICENSE.md)*
*A peace-first social deduction game*
