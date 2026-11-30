// OVERCLOCK (OC9 — THE FIRST-TIME RULES CARD): a test phone that has met every challenge — its rules cards run today's 7 s (never waiting on
// GOT IT). `except` = types this phone has NOT met (the waiting card's own checks).
export const OC_TYPES = ['unscramble', 'memory', 'oddone', 'math', 'pattern', 'trivia', 'stroop', 'reflex', 'count', 'truefalse', 'timeline', 'closest', 'rewire', 'missinglink', 'spellcheck', 'compass', 'sortit', 'higherlower', 'dumbluck'];
export const seenAll = (page, except = []) => page.evaluateOnNewDocument(list => { try { if (!localStorage.getItem('oc:seen')) localStorage.setItem('oc:seen', list); } catch { /* fine */ } }, OC_TYPES.filter(t => !except.includes(t)).join(' '));
