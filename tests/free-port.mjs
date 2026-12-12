// THE TWO MORE GIFTS PASS (Dec 12 2026 — NO RED IS EVER CARRIED): a unit test that starts its own scripts/serve.mjs asks the OS for a FREE port.
// A random one in 40000–61000 (what password-list + overclock-reserve did) overlaps Windows' ephemeral range (49152+): with a harbor run holding
// many sockets on the Beelink, the port was already taken and the server exited ("server exited" — the suite's one red that run).
import { createServer } from 'node:net';
export const freePort = () => new Promise((ok, bad) => { const s = createServer(); s.once('error', bad); s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => ok(port)); }); });
