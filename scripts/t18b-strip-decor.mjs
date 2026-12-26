// T18b: throws the shot's old decor trees and hills away (all of them, also the ones that
// switch on and off) - the background group of src/background.js replaces them. Banks stay (the
// mid-ground snow line is not a tree or a hill). S12's decor is replaced by a note: its trees
// are the world-placed list in src/background-data.js. Usage: node scripts/t18b-strip-decor.mjs s03 s04 ...
import { readFileSync, writeFileSync } from "node:fs";

for (const id of process.argv.slice(2)) {
  const file = `src/shots/${id}.js`;
  const src = readFileSync(file, "utf8").split("\n");
  const start = src.findIndex(l => /^  decor: \[/.test(l));
  if (start < 0) { console.log(id, "no decor field"); continue; }
  let end = -1;
  for (let i = start + 1; i < src.length; i++) if (/^  \],/.test(src[i])) { end = i; break; }
  if (end < 0) throw new Error(`${id}: decor block not closed`);
  const banks = src.slice(start + 1, end).filter(l => /t: "bank"/.test(l));
  let repl;
  if (id === "s12") {
    repl = [
      "  // T18b: the shot's old trees and hills are thrown away - its background is the world-",
      "  // placed list S12_TREES in src/background-data.js, built by src/background.js.",
    ];
  } else if (banks.length) {
    repl = [
      "  decor: [",
      "    // T18b: the shot's trees and hills are thrown away - the background group of",
      "    // src/background.js (data in src/background-data.js) hangs them on the camera and",
      "    // turns them as one piece. The bank (the mid-ground snow line) stays.",
      ...banks,
      "  ],",
    ];
  } else {
    repl = [
      "  // T18b: the shot's old decor trees and hills are thrown away - the background group of",
      "  // src/background.js (data in src/background-data.js) hangs them on the camera and turns",
      "  // them as one piece.",
    ];
  }
  src.splice(start, end - start + 1, ...repl);
  writeFileSync(file, src.join("\n"));
  console.log(id, `decor ${start + 1}-${end + 1} replaced (${banks.length} bank kept)`);
}