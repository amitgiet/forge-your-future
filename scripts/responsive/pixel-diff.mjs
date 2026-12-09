// Compares two screenshot folders for the mobile widths. Any difference = failure.
//   node scripts/responsive/pixel-diff.mjs docs/responsive-baseline/before docs/responsive-baseline/after [360,390]
// Byte-compares PNGs (rendering is deterministic for the same build/browser). A mismatch prints the file;
// open both images to judge. Data-driven changes (timers, "Hi name") must be frozen in the test account.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const [a, b, w = '360,390'] = process.argv.slice(2);
if (!a || !b) { console.error('usage: pixel-diff.mjs <before> <after> [widths]'); process.exit(2); }
let bad = 0, ok = 0;
for (const width of w.split(',')) {
  for (const theme of ['light', 'dark']) {
    const da = join(a, `${width}-${theme}`), db = join(b, `${width}-${theme}`);
    if (!existsSync(da)) continue;
    for (const f of readdirSync(da)) {
      const pb = join(db, f);
      if (!existsSync(pb)) { console.log(`MISSING  ${width}-${theme}/${f}`); bad++; continue; }
      if (Buffer.compare(readFileSync(join(da, f)), readFileSync(pb)) !== 0) { console.log(`CHANGED  ${width}-${theme}/${f}`); bad++; } else ok++;
    }
  }
}
console.log(`${ok} identical, ${bad} different`);
process.exit(bad ? 1 : 0);
