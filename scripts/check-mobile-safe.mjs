// Guard for "mobile must not change": in the diff vs a base ref, any className token that was
// REMOVED and is not responsive-prefixed (md:/lg:/xl:/2xl:) must reappear in the added lines of the same file.
// Heuristic, not proof: pair it with the screenshot diff.
//   node scripts/check-mobile-safe.mjs [baseRef=main]
import { execSync } from 'node:child_process';

const base = process.argv[2] || 'main';
const diff = execSync(`git diff -U0 ${base}...HEAD -- 'src/**/*.tsx' 'src/**/*.jsx'`, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const files = diff.split(/^diff --git /m).slice(1);
const tokenRe = /["'`]([^"'`]*)["'`]/g;
const tokens = (lines) => {
  const s = new Set();
  for (const l of lines) for (const m of l.matchAll(tokenRe)) for (const t of m[1].split(/\s+/)) if (t) s.add(t);
  return s;
};
let failed = 0;
for (const f of files) {
  const name = f.match(/ b\/(.+)\n/)?.[1];
  const removed = [], added = [];
  for (const l of f.split('\n')) {
    if (l.startsWith('---') || l.startsWith('+++')) continue;
    if (l.startsWith('-')) removed.push(l.slice(1)); else if (l.startsWith('+')) added.push(l.slice(1));
  }
  const add = tokens(added);
  const lost = [...tokens(removed)].filter((t) => /^[a-z!\[-][\w\-\[\]\/.%#:(),]*$/i.test(t) && !/^(sm|md|lg|xl|2xl):/.test(t) && !add.has(t) && /[-\[]/.test(t));
  if (lost.length) { failed++; console.log(`${name}\n  removed/changed base classes: ${lost.join(' ')}`); }
}
console.log(failed ? `\n${failed} file(s) need review` : 'OK: no base class removed');
process.exit(failed ? 1 : 0);
