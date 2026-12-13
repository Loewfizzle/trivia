// THE LOCKDOWN PASS — /api/report's PURE player count (its own module: tests/unit-imports.test.mjs — a unit test never reaches api/_lib/fb.js).
export const realPlayers = (names, seated, known) => names.filter(u => !!((seated && seated[u]) || (known && known[u])));
/** THE LOCKDOWN PASS — A3 GHOST SEATS (PURE): the PAID count = the DISTINCT PROFILES among the real names (pids: uid → pid). A seat with no
 *  profile (a free anonymous uid — THE SERVER REVIEW's "8-player win every 47 s") is never counted, and one profile on several devices
 *  counts once — the credited set's own rule (a uid with no profile is never credited). Every board / achievement / race that reads n
 *  reads this. */
export const countReal = (names, seated, known, pids) => new Set(realPlayers(names, seated, known).map(u => pids && pids[u]).filter(Boolean)).size;
