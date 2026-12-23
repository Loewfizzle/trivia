# XP, LEVELS + ACCOUNTS — BUG HUNT (Dec 22–23 2026, overnight) — JOB 1 of two

The brief: the owner's prompt. The decisions: `docs/games/plan.md` "XP, LEVELS + ACCOUNTS — BUG HUNT". A code review + fixes: every bug below was red on the
code before (398730e4) first. Nothing already earned was touched, no backfill.

## THE CLOCK
- Started 11:25 PM. The owner was told about 7 hours for both jobs (6 to 9).
- The estimate after reading (11:50 PM): JOB 1 about 3 h, JOB 2 about 3 h 30 min. Done near 6:30 AM.

## THE START
- `gh run list`: no red waiting (tests 51242642490 green). THE INBOX: one entry addressed to this pass (TO THE NEXT ROOMS / SERVER PASS). `scripts/lab-export.mjs`:
  no FIX open.

## WHAT WAS WRONG (worst first — what a player notices now)
1. **A daily paid twice.** A player's card kept its last 60 paid things; quick solo runs, matches and dailies shared them. 60 or more solo runs after a
   daily, then that daily's finish sent again (a lost answer): 15 XP more, its points and its streak day counted again. A day's keys have their own room now (three
   weeks of days), a match's: the newest 60 + everything of the last 24 hours (`progress.js#pruneKeys`).
2. **A finished match paid to the wrong card, or to nobody.** A match still waiting on the phone (no signal, or the server's 45 s hold) was paid to the card
   the phone wore when it was SENT. Another card restored meanwhile: that card got it. Signed out by MAKE A NEW KEY: lost for good. Now the card the phone wore
   when the match ENDED (`profiles.js#payeeOf`) — unless that is a card nobody ever played (the one a phone makes by itself before BRING YOUR CARD): then the real one.
3. **Level, THE BOARD and THE RACE behind the pay.** The server paid, then wrote what everybody sees in a second step. If it stopped in between, or two payments
   met (a match + a daily, a match + the hide switch, a place bonus + today's daily), the older numbers could stay until the next game. Now every payer reads
   the card again after writing and repeats until it agrees (`api/_lib/publish.js#settlePublished`), a report sent again finishes the job, and the end screen gets its XP lines.
4. **THE BOARD's DAILY POINTS without the place bonus.** THE RACE had 1st / 2nd / 3rd's points, THE BOARD's daily rows only after the player's next daily.
5. **The table waited 47 s for a player who had left and started solo runs.** Each quick solo run restarted the 45 s clock of room matches. A solo run does not
   touch that clock any more (`lg`). (The inbox's suspicion: PROVEN.)
6. **The host's start time decided other people's pay** (`game/go`, no bound). Set to long ago, a guest's earlier match elsewhere "overlapped" and he got nothing;
   set to the future, one account was paid in two rooms at once. The server holds it to the players' own first stamps now (`report.js#matchStart`). No rules change.
7. **Two keys, and the phone could keep the dead one.** A first visit asked twice at once (the name typed again while the first call was out) made the card twice: a second
   key that killed the first + a second name tag held for good. One call makes it now, with its key in the same write.
8. **No key at all, and nothing said so.** The answer with a new card's key is said once; lost on the way, the phone had none. It asks for one now, on the card's first
   day only and while it is the card's only device (`profiles.js#firstKeyAgain`).
9. **MAKE A NEW KEY on two devices at once** signed BOTH out, with two keys that worked. The first one wins now; the other is told it was signed out.
10. **An old key used in the very second it was replaced** left that device signed in. It is asked again after the link now.
11. **Two renames at once** both went through, and one name tag stayed taken for good.
12. **Level 1's card (THE GILDED) never came** to a player whose first play ever was a daily that brought another item. The next payment gives it now (`rewardsUpTo`).
13. **UNBROKEN / THE SMOKE TUBE could be "proven" by a night nobody played**: a daily settled the next morning, or a PENTHOUSE given at the close, was stamped with the
    day it was written. Those keys no longer prove a night (`streak.js#matchDays`).
14. **RECENTLY PLAYED WITH** left out a player the 45 s hold had kept back. · **The phone's own card went back** to older numbers when a late answer about an
    older match came in (`me.js#applyOutcome`), until the next visit.

## THE LEADS
| | |
| --- | --- |
| 1. paid, but the profile says otherwise | (a) + (b) PROVEN — 3 above, both directions, + the hide switch, + the place bonus |
| 2. the 60 keys | PROVEN for a daily's finish — 1 above. A match sent again is sealed by `results/` (14 days), a day's close by its own marker: no second pay |
| 3. a changed account with a report waiting | PROVEN — 2 above. Already right: a match over BEFORE the sign-out, and a card nobody played |
| 4. the 47 s · `game/go` | both PROVEN — 5 + 6 above |

## HOW IT WAS HUNTED
- `tests/random-years.test.mjs`: 16 players × 900 days through the server's own steps, each night against a second, plain book-keeping: XP = the sum of what was
  paid, the level its XP's, every item announced once, the streak = the nights played, the week = its payments, nothing paid twice whatever is sent again. Both clock changes,
  New Year, a leap day.
- `tests/integration/accounts.test.mjs`: every case above red on 398730e4 first. THE STORM: fifteen nights over New Year, six players, every phone of a table reporting at once,
  one write in eight dying, everything sent again: the stats, the profile, THE BOARD, THE RACE and the champion say the same every night. The old code was wrong on the first night.
- `kit/db-faults.mjs`: a write that dies, or is slow, on purpose.

## THE FRESH READER (scripts on the emulators; had not seen these findings) — on the fixed code
Two rounds, about 22 minutes of running. **Nothing proven.** Tried and held:
- One match reported by several calls at once, held by the 45 s gap, the card swapped before / between the reports: 120 random rounds, nothing paid twice, nobody else changed. A run
  reported again, or under another room's code. More than 20 room matches or 4 solo runs a day.
- An old key, a signed-out device, two new keys at once, a first visit twice, renames, a guessed key. Passkeys: a used challenge, another uid's, another address, a cloned counter.
- THE PASSWORD: finished without playing, before the end, three times at once, another game, another player's ids. Friends: a block, a stranger, a missing request. Invites from outside
  the room, a favour / birthday / sighting twice.
- About 45 private paths as a stranger under the real rules: three opened, all public on purpose (the city, the words of closed rooms, the champion's public face).
- 200 KB strings, lists of 5,000, `__proto__`, NaN: no crash, nothing stored past its limit.

NOT run by the reader: the four proof games' resend with several phones · 3 or 4 phones in one resend race · COAST CLEAR's, THE DROP's and the three-tries dailies' own moves. (THE STORM races
2 to 5 phones on PRISM DROP; those dailies' own server suites are green.)

## SUSPECTED (no proof — untouched)
- A RELEASE from the HELD LIST that dies in the middle: tapped again it brings the board rows, but the profile's count of plays may wait for the next game.
- A finish whose first call died in the same moment a match was paid: everything is right, but that end screen has no XP line ("sent again" announces nothing, a rule of its own).
- A phone that still holds an OLD key when a new card's first answer is lost: the new card's key is not asked for again (the phone does hold a key).

## WHO MAY HAVE BEEN PAID WRONG BEFORE (nothing touched; the live database cannot be read from the build machine, so nobody is counted)
- 15 XP and a daily's points too many: a player with 60+ solo runs between a daily and that daily's finish sent again. Needs a lost answer too: rare.
- A match missing, or on another card of the same person: whoever made a new key, or restored a card, while a match was still waiting on the phone.
- A match missing for a guest whose host's clock stamp was wrong; a level or a board row that stood still until the next game (it has put itself right since).
- UNBROKEN / THE SMOKE TUBE given on a night only "proven" by a daily settled the next day.

## THE FINAL TESTS + THE CLOUD
- Local: unit 4,155 (one red: a test that pinned the old words of a fixed line, corrected) · every server file of the cloud's `api` job + the backup, 0 fail (accounts 25, server 121,
  rules 137, progression 10, room-races 22, friends 11 …) · e2e-profiles 151 · e2e-friends · e2e-gifts · e2e-password 42 · e2e-conn 21 · e2e-oc-solo 38 · e2e-smoke. e2e-jaywalk-match was changed
  in one line of its SETUP (the clock it resets has a new name) and not run here.
- **THE CLOUD: GREEN on the first run** (tests 51256264546, all 8 jobs) · LIVE at be8eb97f (checked: the served files = the repo). RE-PUBLISH: NO.
- **The clock:** 11:25 pm → 12:45 am = 1 h 20 min, against 3 h. Why less: the leads named the right places, and the fresh reader needed 22 minutes, not an hour.
