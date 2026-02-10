# Cat Town — Printable Reference Sheet (v1.2)

> **Cat Town** is a social deduction game where cats defend their community
> through discussion, debugging, and careful judgment — never violence.
> Predators lurk among you, and neglect breeds danger. Clear the fog,
> find the coyotes, and keep your town standing. *Restraint wins. Panic doesn't.*

---

## At a Glance

| | |
|---|---|
| **Players** | 5-10 (recommended 6-8) |
| **Roles** | Cats, Coyotes, Fleas (system) |
| **Goal** | Cats: clear fog + imprison all coyotes. Coyotes: outlast the cats. |

---

## Setup

1. Assign roles secretly (see Role Distribution table below)
2. Set **Fog = 3** (High)
3. Set **Fleas = 1**
4. Prison starts **empty**
5. Read the Design Laws aloud once

---

## Role Distribution

| Players | Cats | Coyotes |
|---------|------|---------|
| 5       | 4    | 1       |
| 6       | 4    | 2       |
| 7       | 5    | 2       |
| 8       | 5-6  | 2       |
| 9       | 6    | 3       |
| 10      | 7    | 3       |

---

## Round Structure

Each round: **Day** then **Night**

### Day Phase (in order)

```
1. DISCUSSION    Free talk, accusations, reasoning
                 (prisoners may speak but not vote or debug)

2. DEBUG         Optional. One player volunteers, group approves by majority.
   (optional)    Effect: Fog -1, Fleas -1 (minimum 0)
                 The debugger CANNOT vote this round.

3. VOTE          Choose exactly ONE:
                   [ ] Imprison one player     (+1 Flea as cost)
                   [ ] Release one prisoner
                   [ ] No action
                 Majority required. Ties = no action.
```

### Night Phase (in order)

```
1. COYOTES ACT   If Fog >= 2, coyotes may unanimously choose
                  one non-imprisoned cat to kill.
                  If Fog <= 1, coyotes CANNOT kill.

2. FLEAS ACT     Roll 1d6.
                  If roll <= current Flea count, one random
                  non-imprisoned player dies.
                  (Fleas can hit anyone — cats or coyotes.)
```

---

## Tracks

### Fog Track

```
  [3]  ------>  [2]  ------>  [1]  ------>  [0]
  HIGH                                     CLEAR
  Coyotes       Coyotes       Coyotes       Cats can
  can kill      can kill      CANNOT kill   win now
```

Each successful Debug reduces Fog by 1.

### Flea Track

```
  [0]   [1]   [2]   [3]   [4]   [5]
   0%   17%   33%   50%   67%   83%   <-- chance of death per night
```

- Fleas increase by 1 for each imprisonment
- Fleas decrease by 1 for each Debug (minimum 0)
- **Flea cap: 5** (cannot exceed)
- **Collapse: if Fleas reach 5 and Fog > 0, coyotes win immediately**

---

## Win Conditions

### Cats win if ALL are true:

- [ ] Fog = 0 (fully cleared)
- [ ] Fleas = 0 (town is clean)
- [ ] All coyotes are in prison
- [ ] At least one cat is alive
- [ ] No cat is in prison

### Coyotes win if ANY is true:

- [ ] All cats are dead
- [ ] All living cats are in prison
- [ ] Collapse (Fleas = 5 while Fog > 0)

### Fleas never win. They only punish neglect.

---

## Absolute Rules

| Rule | Meaning |
|---|---|
| Cats never kill | No cat ability causes death — ever |
| Coyotes can kill | Only at night, only when Fog >= 2 |
| Fleas can kill | Random, based on Flea count |
| Fleas are not players | They are a system mechanic |
| Prison is not death | Prisoners are alive and can speak |
| Release is always allowed | You may always vote to release |

---

## Role Cards

### Cat

> You are a **Cat** of Cat Town. Discuss, debug, and vote to
> protect your home. You can imprison suspects — but never kill.
> Restraint is your strength. Win by clearing the fog and jailing
> every coyote.

### Coyote

> You are a **Coyote** hiding among the cats. At night, when fog
> is thick, you may hunt. By day, sow confusion and avoid suspicion.
> Win by outlasting the cats — through silence, misdirection,
> or neglect.

### Flea Reference Card

> Fleas are no one's friend. They grow when the town makes mistakes.
> Each night, they roll for chaos — and the more there are, the
> worse the odds. Keep your town clean.

---

## Design Laws (read aloud before game 1)

> *Debugging reveals predators.*
> *Enforcement without clarity fails.*
> *Clarity without enforcement fails.*
> *Cats win by restraint and truth.*

---

## Quick Strategy Tips

**For Cats:**
- Debug early — reducing Fog shuts down coyote kills
- Every imprisonment costs +1 Flea, so be sure before you vote
- Fleas must reach 0 to win — mistakes require extra cleanup rounds
- You must release any imprisoned cats before you can win
- Coordinate: someone debugs, the rest build a case

**For Coyotes:**
- Stall debugging — volunteer to debug and seem helpful, or argue it's not needed yet
- Push for hasty imprisonments — each one adds a Flea that cats must clean up to win
- Fog is your lifeline; once it drops below 2, you can't kill
- If enough chaos builds, Fleas do your work for you

---

## Beginner Mode

For your first game, **remove Fleas entirely**:

- Skip the Flea track, the d6 roll, and the imprisonment penalty
- The game becomes a clean deduction loop: debug to reduce Fog,
  vote to imprison suspects, win by jailing all coyotes
- Use a fixed round limit equal to player count
- Introduce Fleas in your second game

---

## Moderator Cheat Sheet

**Night script (read aloud):**

> "Town, close your eyes."
> *(pause)*
> "Coyotes, open your eyes."
> *(If Fog >= 2)* "You may point to one cat to remove. Agree silently."
> *(If Fog <= 1)* "The fog is too thin. You may not hunt tonight."
> "Coyotes, close your eyes."
> *(Roll 1d6 for Fleas. If roll <= Flea count, randomly select a non-imprisoned player.)*
> "Town, open your eyes."
> *(Announce any deaths: "The town lost [name] in the night." Do not reveal roles of the dead.)*

**Day script:**

> "Discussion is open."
> *(After discussion)* "Would anyone like to debug? Raise your hand."
> *(If volunteer, majority vote to approve)* "Debug succeeds. Fog is now [X]. Fleas are now [Y]."
> "Time to vote. You may imprison, release, or take no action."
> *(Tally votes. Majority wins. Announce result.)*
> *(If imprisonment)* "Fleas increase by 1. Fleas are now [Y]."

---

*Cat Town v1.2 | Licensed under [GCOSL v1.0](LICENSE.md)*
*A peace-first social deduction game*
