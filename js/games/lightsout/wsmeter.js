// LIGHTS OUT — THE WIRE METER (P1, THE LAB ONLY — docs/lightsout.md "THE LAB"). Counts what really crosses the database's socket: every
// frame sent + received by THIS context (the page, or a bot's worker), in characters (the SDK's frames are ASCII JSON: a character = a
// byte). Installed BEFORE the Firebase SDK loads, on the lab page and in its workers only — the game never imports it.
export function installWsMeter(g = globalThis) {
  const m = { up: 0, down: 0, upN: 0, downN: 0 };
  const WS = g.WebSocket;
  if (!WS) return m;
  if (WS.__loMeter) return WS.__loMeter;
  const size = d => (typeof d === 'string' ? d.length : d && (d.byteLength || d.size) || 0);
  class MeteredSocket extends WS {
    constructor(...a) { super(...a); this.addEventListener('message', e => { m.down += size(e.data); m.downN++; }); }
    send(d) { m.up += size(d); m.upN++; super.send(d); }
  }
  MeteredSocket.__loMeter = m;
  g.WebSocket = MeteredSocket;
  return m;
}
/** what the plan's meter adds a frame — the socket's own header (2 bytes down) + the encryption's record (TLS 1.3: 22 bytes): an ESTIMATE,
 *  named as one wherever it shows (the plan counts "connection and encryption overhead"; a frame's own characters are measured) */
export const FRAME_OVERHEAD = 24;
