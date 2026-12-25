import { readFileSync } from 'node:fs';
const j = JSON.parse(readFileSync('out/check.json', 'utf8'));
const shots = process.argv[2] ? process.argv[2].split(',') : ['S03', 'S04', 'S05', 'S07'];
for (const fr of j.frames) {
  const shot = (fr.info || {}).shot;
  if (!shots.includes(shot)) continue;
  const bad = (fr.places || []).filter((b) => b.place == null || b.place > 2.5);
  const miss = fr.missingObjects || [];
  if (bad.length || miss.length) {
    const parts = bad.map((b) => {
      if (b.place == null) return `${b.n} NOT-IN-PIC`;
      return `${b.n} ${b.place.toFixed(1)}% dx${b.dx} dy${b.dy} sz${(b.size ?? 1).toFixed(2)}`;
    });
    console.log(shot, 'f' + fr.f, miss.length ? 'missing:' + JSON.stringify(miss) : '', parts.join(' | '));
  }
}