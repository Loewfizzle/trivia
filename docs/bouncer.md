# THE BOUNCER (NOT a game yet — B1: THE LAB)

A DAILY game + a live ROOM match, id `bouncer`: first person at the speakeasy's door at NIGHT; TURN AWAY (the left half) or LET IN (the
right half) by a door rule that keeps changing; THREE STRIKES end the run. The owner's decisions: `docs/games/plan.md` "THE BOUNCER
(Dec 13–14)". The passes: **B1 THE LAB** (`docs/games/passes/bouncer-b1.md` — the engine, the sim, the grey-box lab page) → B2 THE LOOK +
THE SOUND → B3 THE DAILY → B4 THE ROOM.

## THE TUNING TABLE (`tuning.js` — ONE place; `tests/bouncer-engine.test.mjs` holds this table to the file)
Ticks are 1 / 60 s. A run is judged with ITS table (`engine.js#tuneOf`): a number changed here is a new rule set for B3's judge.

| name | value | what |
| --- | --- | --- |
| `strikes` | 3 | THREE STRIKES end the run |
| `banned` | 1 | BANNED TONIGHT is in play (DECOY NIGHT needs it) |
| `intro` | 120 | the troublemaker's flash at the start of every try, ticks (2 s); no tap counts in it |
| `intro2` | 150 | … with TWO troublemakers (DOUBLE TROUBLE: 2.5 s) |
| `buzz` | 30 | a strike pauses the line on the buzzer (0.5 s) |
| `flick` | 30 | the sign flickers (0.5 s), THEN changes |
| `lock` | 8 | THE LOCK: a party can be called from this many ticks after stepping up (a double tap never calls a guest unseen) |
| `from` | 0 | THE LAB's "start further up the line": guests skipped |
| `speedPct` | 100 | THE LAB's speed ×, percent |
| `walk0` | 30 | THE CURVE — the walk to the rope at tier 1, ticks |
| `walkMin` | 9 | … its floor (never reached) |
| `walkK` | 20 | … how fast it falls (tenths: 20 = half the way down by tier 3) |
| `win0` | 120 | THE CURVE — the window AT the rope at tier 1, ticks (the day's ramp: ± 6) |
| `winMin` | 16 | … its floor (never reached) |
| `winK` | 20 | … how fast it falls (tenths; the day's ramp: ± 2) |
| `tierStep` | 30 | past the tier table: one more tier every this many guests, for ever |
| `freshAdd` | 24 | the first guest under a new sign waits this much longer (the sign has to be read) |
| `pairWin` | 130 | a PAIR waits this percent of a single's window (two to read) |
| `slowN` | 2 | after a NEW combined rule the line slows for this many guests … |
| `slowPct` | 150 | … to this percent of their walk + window |
| `base` | 10 | a right call = base × the speed tier × the streak multiplier |
| `streak2` | 5 | right calls in a row for ×2 |
| `streak3` | 12 | … for ×3 |
| `streak4` | 20 | … for ×4 — THE CAP |
| `freshX` | 3 | the first right call after a rule change: + this × (base × tier) |
| `pairPts` | 200 | a pair's right call, percent of a single's |
| `banX` | 5 | turning the troublemaker away: + this × (base × tier) |
| `chg0Lo` | 6 | the first rule change: guest … |
| `chg0Hi` | 8 | … to |
| `flip0Lo` | 3 | EARLY FLIP: the first change at guest … |
| `flip0Hi` | 4 | … to |
| `gapLo` | 8 | guests between two changes, early … |
| `gapHi` | 14 | … to |
| `lateLo` | 5 | … late … |
| `lateHi` | 9 | … to |
| `lateFrom` | 6 | the change number the gaps start shrinking at |
| `lateFull` | 12 | … are fully late at |
| `pairsFrom` | 30 | PAIRS (layer 4) from this guest |
| `darkFrom` | 70 | THE SIGN GOES DARK from this guest |
| `cflipFrom` | 100 | a flip INSIDE a combined rule from this guest |
| `vipPairFrom` | 130 | a VIP inside a pair from this guest |
| `passPct` | 50 | a guest passes the rule, percent |
| `nearPct` | 70 | a guest who fails a combined rule wears ONE of the two, percent |
| `pairPct` | 26 | a party is a pair, percent |
| `pairAllPct` | 48 | … on PAIRS ALL NIGHT |
| `pairBoth` | 45 | a pair: both pass, percent |
| `pairOne` | 40 | … exactly one breaks it (the rest: both do) |
| `vipFrom` | 4 | a VIP never before this guest |
| `vipPct` | 6 | a guest is a VIP, percent |
| `vipRushPct` | 18 | … on VIP RUSH |
| `vipFail` | 70 | a VIP breaks the rule this often (the star is what lets them in) |
| `decoyPct` | 6 | a guest is a decoy, percent |
| `decoyNightPct` | 18 | … on DECOY NIGHT |
| `decoyPass` | 65 | a decoy passes the rule this often (turning them away = the strike) |
| `traitPct` | 12 | a guest carries some trait of an area, percent (never a banned one by accident) |
| `wearMain` | 78 | a guest wears one of tonight's main props, percent |
| `wearSide` | 45 | … and the side prop |
| `banFrom` | 15 | the troublemaker's first visit: never before this guest |
| `banSpan` | 22 | … within this many guests after |
| `banBack` | 45 | the return (once): this much later, at least |
| `banBackSpan` | 40 | … within this many guests after |
| `darkPct` | 22 | a stretch between two changes has a dark spell, percent |
| `darkNightPct` | 55 | … on SIGN GOES DARK |
| `darkLo` | 3 | a dark spell lasts … guests |
| `darkHi` | 5 | … to |
| `samePct` | 30 | SAME AS LAST (its night): a change is its sign this often, percent |
| `clockPer` | 54 | THE MATCH CLOCK (B4): one "guest" of the schedule every this many ticks |
