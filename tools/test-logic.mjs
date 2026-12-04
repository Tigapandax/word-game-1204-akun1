// SHRINKWORD logic test: extracts the pure-logic block from game/index.html and
// simulates a win round, a 7->6->5 shrink round, and losing rounds.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, "..", "game", "index.html"), "utf8");
const start = html.indexOf("/*LOGIC-START*/");
const end = html.indexOf("/*LOGIC-END*/");
if (start < 0 || end < 0) { console.error("FAIL logic markers missing"); process.exit(1); }
const code = html.slice(start, end);
const moduleStub = { exports: {} };
new Function("module", code)(moduleStub);
const G = moduleStub.exports;

let fails = 0;
function check(name, cond, extra = "") {
  console.log((cond ? "PASS" : "FAIL") + " " + name + (extra ? " — " + extra : ""));
  if (!cond) fails++;
}
function mulberry32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a);
  t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function zeroExact(state){
  for (const w of G.wordsOfLength(state.length))
    if (w !== state.target && G.countExact(G.evaluateGuess(w, state.target)) === 0) return w;
  throw new Error("no zero-exact guess for " + state.target);
}
function holding(state){
  for (const w of G.wordsOfLength(state.length))
    if (w !== state.target && G.countExact(G.evaluateGuess(w, state.target)) >= 1) return w;
  throw new Error("no holding guess for " + state.target);
}

// Word-bank integrity: every listed word really has its bucket length, no dupes.
let total = 0;
for (const n of [7,6,5,4]) {
  const raw = G.WORDS[n], clean = G.wordsOfLength(n);
  total += clean.length;
  check(`word bank ${n}-letter clean`, raw.length === clean.length && new Set(clean).size === clean.length,
    `${clean.length} words, raw=${raw.length}`);
  check(`word bank ${n}-letter size>=60`, clean.length >= 60);
}
check("word bank total >=300", total >= 300, `total=${total}`);

// Feedback correctness incl. duplicates.
check("feedback exact/present/absent",
  JSON.stringify(G.evaluateGuess("CRANE","CRANE")) === JSON.stringify(["exact","exact","exact","exact","exact"]) &&
  JSON.stringify(G.evaluateGuess("EERIE","ERASE")) === JSON.stringify(["exact","absent","present","absent","exact"]),
  JSON.stringify(G.evaluateGuess("EERIE","ERASE")));

// Scenario 1: win at 7 letters.
{
  const s = G.createGame(mulberry32(42));
  const t = s.target;
  const r = G.applyGuess(s, t);
  check("scenario win", r.ok && r.event === "win" && s.status === "won" && s.roundScore === 700 + 50*7,
    `target=${t} score=${s.roundScore}`);
}
// Scenario 2: shrink 7 -> 6 -> 5, then hold, then win at 5 for fewer points.
{
  const s = G.createGame(mulberry32(7));
  const t7 = s.target;
  const r1 = G.applyGuess(s, zeroExact(s));
  const ok1 = r1.event === "shrink" && s.length === 6 && s.target.length === 6 && s.target !== t7;
  const r2 = G.applyGuess(s, zeroExact(s));
  const ok2 = r2.event === "shrink" && s.length === 5 && s.target.length === 5;
  const before = s.length;
  const r3 = G.applyGuess(s, holding(s));
  const ok3 = r3.event === "hold" && s.length === before;
  const r4 = G.applyGuess(s, s.target);
  check("scenario shrink 7->6->5", ok1 && ok2, `7:${t7} -> 6 -> 5, shrinks=${s.shrinks}`);
  check("scenario hold keeps length", ok3);
  check("scenario win at 5 pays less", r4.event === "win" && s.roundScore === 500 + 50*s.guessesLeft,
    `score=${s.roundScore} guessesLeft=${s.guessesLeft}`);
}
// Scenario 3a: lose by shrinking below 4.
{
  const s = G.createGame(mulberry32(99));
  let last;
  while (s.status === "playing") last = G.applyGuess(s, zeroExact(s));
  check("scenario lose by shrink-away", s.status === "lost" && last.event === "lose-shrink" && s.length === 4,
    `guessesUsed=${8-s.guessesLeft}`);
}
// Scenario 3b: lose by running out of guesses while holding.
{
  const s = G.createGame(mulberry32(123));
  let last;
  while (s.status === "playing") last = G.applyGuess(s, holding(s));
  check("scenario lose by guesses exhausted", s.status === "lost" && last.event === "lose-guesses" && s.guessesLeft === 0);
}
// Guards: illegal guesses do not consume a turn; hint reveals exact letter.
{
  const s = G.createGame(mulberry32(5));
  const bad = G.applyGuess(s, "ZZZZZZZ");
  const h = G.useHint(s);
  check("illegal guess rejected free", !bad.ok && s.guessesLeft === 8);
  check("hint reveals exact letter", h.ok && s.target[h.position] === h.letter, `pos=${h.position} ${h.letter}`);
}
console.log(fails ? `\n${fails} FAILURES` : "\nALL TESTS PASSED");
process.exit(fails ? 1 : 0);
