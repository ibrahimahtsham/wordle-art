// Wordle Art: enter today's answer, pick a picture, get the guesses that draw it.
(function () {
  const $ = (id) => document.getElementById(id);
  const today = new Date().toLocaleDateString("en-CA"); // local YYYY-MM-DD

  let answer = "";
  let index = null;     // pattern key -> words
  let mode = "win";
  let current = null;   // picture being viewed

  // ---------- helpers ----------

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  function show(view) {
    ["enter", "gallery", "art"].forEach((v) => ($("view-" + v).hidden = v !== view));
    $("back").hidden = view === "enter";
  }

  let toastTimer;
  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.hidden = true), 1500);
  }

  // Words that make a row pattern: common words first, rare ones only if needed.
  function wordsFor(pattern) {
    const list = index[pattern.join("")] || [];
    const common = list.filter(Wordle.isCommon);
    return common.length ? common : list;
  }

  // Pick one word per row, no repeats. Returns null if the picture can't be made.
  function pickWords(rows, random) {
    const used = new Set();
    const out = [];
    for (const p of rows) {
      const pool = wordsFor(p).filter((w) => !used.has(w));
      if (!pool.length) return null;
      const w = random ? pool[Math.floor(Math.random() * pool.length)] : pool[0];
      used.add(w);
      out.push(w);
    }
    return out;
  }

  // ---------- build the gallery ----------

  const WIN = [2, 2, 2, 2, 2];
  const BLANK = [0, 0, 0, 0, 0];
  const isWin = (p) => p.every((c) => c === 2);

  // Ways to color a shape. Each gets (char, row, col) and returns 0/1/2.
  const G = 2, Y = 1;
  const other = (c) => (c === G ? Y : G);
  const SOLID = [
    (ch) => (ch === "#" ? G : 0),                       // green
    (ch) => (ch === "#" ? Y : 0),                       // yellow
    (ch) => (ch === "#" ? G : Y),                       // green on yellow
    (ch) => (ch === "#" ? Y : G),                       // yellow on green
  ];
  const MIXED = [G, Y].flatMap((first) => [
    (ch, r) => (ch === "#" ? (r % 2 ? other(first) : first) : 0),      // alternating rows
    (ch, r, c) => (ch === "#" ? (c % 2 ? other(first) : first) : 0),   // alternating columns
    (ch, r, c) => (ch === "#" ? ((r + c) % 2 ? other(first) : first) : 0), // checkers
  ]);
  const TWO_TONE = [G, Y].map((a) => (ch) => (ch === "#" ? a : ch === "+" ? other(a) : 0));

  function pictures() {
    const seen = new Set();
    const out = [];
    for (const shape of SHAPES) {
      const twoTone = shape.some((s) => s.includes("+"));
      for (const paint of twoTone ? TWO_TONE : SOLID.concat(MIXED)) {
        let rows = shape.map((s, r) => s.split("").map((ch, c) => paint(ch, r, c)));
        // Win: art + solved row. Lose: art stretched to 6 rows (middle row doubled)
        // and it must fill both the first and the last row.
        if (rows.length === 5) rows = mode === "win" ? rows.concat([WIN]) : rows.slice(0, 3).concat(rows.slice(2));
        else if (mode === "win") continue;
        const empty = (r) => r.every((c) => c === 0);
        if (mode === "lose" && (empty(rows[0]) || empty(rows[5]))) continue;

        // Only the last row of a win may be all green; a loss has none.
        const body = mode === "win" ? rows.slice(0, 5) : rows;
        if (body.some(isWin)) continue;

        const key = rows.map((r) => r.join("")).join("|");
        if (seen.has(key)) continue;
        seen.add(key);

        if (pickWords(rows, false)) out.push(rows);
      }
    }
    return out;
  }

  function miniGrid(rows) {
    const g = el("div", "mini");
    rows.forEach((r) => r.forEach((c) => g.appendChild(el("span", "c" + c))));
    return g;
  }

  function renderGallery() {
    const box = $("gallery");
    box.innerHTML = "";
    const pics = pictures();
    if (!pics.length) box.appendChild(el("p", "hint", "Nothing works with this word."));
    pics.forEach((rows) => {
      const b = el("button", "card");
      b.appendChild(miniGrid(rows));
      b.onclick = () => openArt(rows);
      box.appendChild(b);
    });
  }

  // ---------- one picture ----------

  function openArt(rows) {
    current = rows;
    drawBoard(pickWords(rows, true));
    show("art");
    window.scrollTo(0, 0);
  }

  function drawBoard(words) {
    const board = $("board");
    board.innerHTML = "";
    current.forEach((r, i) => {
      const row = el("div", "board-row");
      r.forEach((c, j) => {
        const t = el("div", "tile c" + c, words[i][j]);
        t.style.animationDelay = j * 60 + "ms";
        row.appendChild(t);
      });
      board.appendChild(row);
    });
  }

  $("reroll").onclick = () => drawBoard(pickWords(current, true));

  // ---------- entering the word ----------

  const entry = $("entry");
  const input = $("entry-input");
  for (let i = 0; i < 5; i++) entry.appendChild(el("div", "tile empty"));

  function drawEntry() {
    const v = input.value;
    [...entry.children].forEach((t, i) => {
      t.textContent = v[i] || "";
      t.className = "tile " + (v[i] ? "filled" : "empty");
    });
  }

  input.addEventListener("input", () => {
    input.value = input.value.replace(/[^a-z]/gi, "").toLowerCase().slice(0, 5);
    drawEntry();
  });
  input.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const w = input.value;
    if (w.length < 5) return shake("Not enough letters");
    if (!Wordle.isValid(w)) return shake("Not in word list");
    start(w);
    localStorage.setItem("wordle-art", JSON.stringify({ date: today, answer: w }));
  });
  // keep the hidden input focused so typing always works
  $("view-enter").addEventListener("click", () => input.focus());

  function shake(msg) {
    toast(msg);
    entry.classList.remove("shake");
    void entry.offsetWidth;
    entry.classList.add("shake");
  }

  function start(w) {
    answer = w;
    index = Wordle.buildIndex(w);
    renderGallery();
    show("gallery");
  }

  // ---------- nav ----------

  document.querySelectorAll(".tabs button").forEach((b) => {
    b.onclick = () => {
      mode = b.dataset.mode;
      document.querySelectorAll(".tabs button").forEach((x) => x.classList.toggle("on", x === b));
      renderGallery();
    };
  });

  $("back").onclick = () => {
    if (!$("view-art").hidden) return show("gallery");
    input.value = "";
    drawEntry();
    localStorage.removeItem("wordle-art");
    show("enter");
    input.focus();
  };

  // ---------- resume today's word ----------

  // A link like  index.html#crane  or  #crane/lose/4  opens straight to that word / picture.
  const [hWord, hMode, hPic] = decodeURIComponent(location.hash.slice(1)).toLowerCase().split("/");
  if (/^[a-z]{5}$/.test(hWord || "")) {
    if (hMode === "lose") {
      mode = "lose";
      document.querySelectorAll(".tabs button").forEach((x) => x.classList.toggle("on", x.dataset.mode === "lose"));
    }
    input.value = hWord;
    drawEntry();
    start(hWord);
    const card = $("gallery").children[+hPic - 1];
    if (card) card.click();
    return;
  }

  try {
    const saved = JSON.parse(localStorage.getItem("wordle-art") || "null");
    if (saved && saved.date === today && saved.answer) {
      input.value = saved.answer;
      drawEntry();
      start(saved.answer);
    }
  } catch { /* ignore */ }
  if (!answer) input.focus();
})();
