// THE PLANNED COUNT (THE DAILIES — BUG HUNT, Dec 21 — docs/testing.md "THE PLANNED COUNT"): a suite says how many checks its whole run makes; ANY end
// before that number is a FAILURE — a silent stop (e2e-daily once ended after 97 of 176 checks and read as a pass), an early return, an exit(0).
//   planned('e2e-daily', 176, () => H.checks.length);        // the smallest whole run; more is fine (a check that depends on the run)
// A chosen PART of a suite (--only, SHOTS=0 where it drops checks …) passes `part: true`: nothing to hold it to but "at least one check".
// It listens to the process's own 'exit': no path out of a suite goes around it.
export function planned(name, count, made, { part = false } = {}) {
  if (!(Number.isInteger(count) && count > 0) || typeof made !== 'function') throw new Error(`planned(${name}): the number of checks + how to count them`);
  process.on('exit', () => {
    const n = made(), want = part ? 1 : count;
    if (n >= want) return;
    console.log(`FAILED: ${name} ended after ${n} of its ${want} planned checks`);
    if (!process.exitCode) process.exitCode = 1;
  });
}
