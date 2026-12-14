// Wordle scoring and word search.
// Colors: 0 = gray, 1 = yellow, 2 = green.

window.Wordle = (function () {
  const ALL = window.COMMON.concat(window.EXTRA);
  const COMMON_SET = new Set(window.COMMON);
  const VALID = new Set(ALL);

  // Score a guess against the answer, same rules as the real game
  // (repeated letters only light up as many times as they appear in the answer).
  function score(guess, answer) {
    const result = [0, 0, 0, 0, 0];
    const left = {};
    for (let i = 0; i < 5; i++) {
      if (guess[i] === answer[i]) result[i] = 2;
      else left[answer[i]] = (left[answer[i]] || 0) + 1;
    }
    for (let i = 0; i < 5; i++) {
      if (result[i] === 2) continue;
      const c = guess[i];
      if (left[c] > 0) { result[i] = 1; left[c]--; }
    }
    return result;
  }

  const key = (pattern) => pattern.join("");

  // Group every word by the pattern it makes against this answer.
  function buildIndex(answer) {
    const index = {};
    for (const w of ALL) {
      const k = key(score(w, answer));
      (index[k] = index[k] || []).push(w);
    }
    return index;
  }

  return {
    score, key, buildIndex,
    isValid: (w) => VALID.has(w),
    isCommon: (w) => COMMON_SET.has(w),
  };
})();
