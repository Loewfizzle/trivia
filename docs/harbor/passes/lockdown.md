# THE LOCKDOWN PASS (a city pass — Dec 12–13 2026)

The five FIX NOW findings of THE SERVER REVIEW (`C:\Users\benja\Downloads\NEON\reviews\review-dec12.md` — A1–A5) + B13 + B15, and a safe
rules file the owner publishes before MON DEC 14, 4 AM ET. Every probe named here lives in `Downloads\NEON\reviews\dec12-probes\` (its
README says which proves what); every run was on this pass's OWN emulators — NEVER THE LIVE SITE.

## STEP 0 — the owner's Dec 12 decisions
Recorded in `docs/harbor/decisions.md` "THE LOCKDOWN PASS", `docs/harbor/plan.md` (OWNER'S NOTES — DEC 12, THE LOCKDOWN PASS) and
`docs/launch.md` "THE DATABASE'S PLAN": BLAZE + a budget alert (the owner's step, planned Dec 13) closes "the database off for the month"
(A4 / B18 / Nov 22 S3); NO auto-lock of a room at its first game; PRISM SCORE RUSH solo keeps its board (B1 — the next city pass).

## GROUP 0 — THE SAFE PUBLISH
`Downloads\NEON\database.rules.dec12-safe.json` = the owed Dec 11 file (`database.rules.dec11-sw-daily-a.json` — B16) with `lo/` SHUT
(A5: `lo/$m` `.read` + `.write` false). LIGHTS OUT's lab keeps its own block in `tests/fixtures/lo-lab-rules.json`, loaded into the
emulator by `tests/integration/kit/lo-lab-rules.mjs` (`lightsout-lab.mjs` for its run; `rules.test.mjs`'s `loTest`). `/api/report { lo }`
answers `no_match` off the emulators. Rules suite 125 / 125. The inbox entry + the push notification sent at once.
