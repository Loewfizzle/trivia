// A guess exactly `off` away from THE FAKE DAILY's target (0 – 999), whatever the target is. `(target + off) % 1000` wraps: at a target of 997 "3 off" became 0, 3 points in
// place of 997 — and the suites' secret is made anew each run, so about 3 runs in 1,000 went red (the cloud, Dec 24). PURE (tests/off-by.test.mjs).
export const offBy = (target, off = 0) => (target + off < 1000 ? target + off : target - off);
/** A wrong word for THE PASSWORD: sharing no letter with the day's words when there is one; else (7 days in 1,000: the two use up the vowels) any other answer — never undefined */
export const missOf = (answers, words) => { const bad = new Set(words.join('')); return answers.find(w => new Set(w).size === 5 && ![...w].some(c => bad.has(c))) || answers.find(w => !words.includes(w)); };
