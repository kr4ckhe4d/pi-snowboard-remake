// make-t15m-data.mjs: type the chest / hands targets of T15m out of reference/keys.json into
// src/riderdata.js (the page must never load reference/; the numbers are typed here once).
// For every shot: the `chest` keys (degrees, linearly interpolated by the gate between keys) and
// the `hands` keys - the two original mitten pixels (or null when hidden) plus the original head
// box centre and width the gate maps them through (to = q + (o - p) * w / w0).
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const KEYS = JSON.parse(readFileSync(join(ROOT, "reference/keys.json"), "utf8"));
const keys = {};
for (const [f, v] of Object.entries(KEYS.keys)) keys[+f] = v;

const shots = [];
for (const s of KEYS.shots) {
  const chest = s.keys.filter(f => keys[f].chest !== undefined)
    .map(f => [f, keys[f].chest]);
  const hands = s.keys.filter(f => keys[f].hands)
    .map(f => {
      const k = keys[f], b = k.boxes.head;
      const p = b ? [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] : null;
      const w = b ? b[2] - b[0] : null;
      const o = k.hands;
      return [f, o[0] || null, o[1] || null, p, w];
    })
    .filter(h => h[3] && h[4]); // the gate only maps through a whole head box
  if (chest.length || hands.length) shots.push({ id: s.id, chest, hands });
}

// T86: the task's measured hand rows (the truth the film runs with); applied over the
// keys.json generation so a re-run of this script reproduces src/riderdata.js byte for byte.
const T86_HANDS = {
  S05: [[120,[121,727],[629,931],[370.5,602],437],[123,[130,790],[735,905],[368,612],438],[126,[150,846],[800,883],[366.5,623],439],[129,[180,850],[844,813],[362,619],444],[134,[215,853],[843,729],[354.5,611.5],451]],
  S14: [[464,null,[182,606],[90.5,526],153],[466,null,[182,606],[90.5,526],153],[467,[64,602],[240,596],[152,519],154],[468,[130,612],[322,608],[227,516],159],[469,[156,616],[345,610],[249,519],159],[471,[178,610],[371,610],[261,524],160],[477,[191,602],[354,618],[249.5,541],151],[483,[313,650],[514,628],[361.5,574],173],[487,[407,656],[612,582],[469,550],172]],
  S15: [[488,[555,636],[641,581],[575,541.5],146],[492,[483,653],[524,610],[505,565],148],[493,null,[150,627],[131,574],149],[494,null,[86,631],[66,579],149],[495,null,[62,628],[43,578],149],[496,null,[62,628],[43,578],149],[497,[114,660],[158,633],[137,576],150],[498,[247,681],[351,668],[271,571.5],170],[501,null,[402,725],[263,609.5],204],[502,[207,676],[424,684],[290,588],200],[503,[211,606],[413,590],[329,554],194,[0,1]],[504,[226,590],[406,572],[331,530],191,[0,1]],[507,[260,559],[432,556],[368,499.5],204,[0,1]],[508,[320,525],[585,514],[455,466],207],[509,[352,514],[648,517],[487,456],212],[510,[393,519],[685,519],[519.5,447.5],219],[513,[522,490],[892,470],[686,416],244],[516,[665,494],[1010,470],[844,408],268]],
};

// s395: CHEST_S10 / HANDS_S10 in the typed file are the jump-row variant that
// make-t49-data.mjs patches onto this file's output (keys.json jump, not the keys
// frames); held here as an override too so a single run of this script reproduces the
// typed file as well.
const T86_S10 = { CHEST: [[273,-40],[282,-25],[291,-50],[300,-65],[309,-75],[315,-75],[321,-70],[327,-35],[333,0],[339,0],[342,0],[345,0],[346,33],[347,40],[348,78],[350,140],[351,187],[352,210],[353,228],[354,258],[356,283],[357,305],[358,312],[360,325]], HANDS: [[273,[321,710],[470,548],[319,569],146],[282,[360,720],[446,557],[311,593.5],120],[291,[412,688],[436,566],[392.5,585.5],121],[300,null,[381,601],[413,529.5],122],[309,null,[250,605],[292,523],136],[315,null,[197,629],[206.5,540],151],[321,null,[207,630],[211,539.5],152],[327,[172,590],[289,614],[240.5,528.5],155],[330,[126,605],[345,650],[252,551],161],[333,[127,608],[326,676],[264,573.5],168],[339,[62,659],null,[219,623.5],198],[342,[49,703],[323,665],[193,615],204],[345,[63,699],[345,651],[193,586.5],208],[346,[84,608],null,[205,445],216.14],[347,[157,572],null,[233,388],226.24],[348,[311,538],null,[300,357],248.056],[350,[454,549],[262,400],[376,341],248.46],[351,[545,540],[262,342],[454,342],229.068],[352,[520,585],[325,338],[494,394],202],[353,null,[365,340],[455,420],202],[354,null,[411,348],[410,428],181.396],[356,null,[428,360],[386,433],174.528],[357,[318,577],[460,376],[340,428],155.54],[358,[312,576],[477,376],[350,424],155.54],[360,[338,632],[560,457],[398,487],190.284]] };

// T90 (s405): the close-up's measured hand rows (reference/start.json scene2.hands): six rows
// 32 to 49, both mittens visible at every one (the old three rows hid the left at 49).
const T90_HANDS = {
  S02: [[32,[17,489],[453,436],[202,290.5],280],[36,[23,489],[468,427],[206.3,287.4],290.9],[39,[11,479],[470,415],[209.5,285],299],[42,[-3,469],[476,408],[199.5,263.7],311.3],[45,[-13,458],[491,409],[189.4,242.4],323.6],[49,[-44,424],[488,381],[176,214],340]],
};

// T91e (s419): with the reach fixed the egg lands ON the row, but on the soft original blob the
// visible mitten centre sits ~ (6,12) px beyond the close-up row at 36..49 (the f36 6x crop reads
// the egg at 445-496/405-450 against the original's 453-502/413-465). The second-hand rows 36-49
// carry that nudge so the egg lands on the visible mitten; row 32 keeps the close-up value (its
// blob reads the other way). The hands gate keeps its slack (1 miss of 134 at baseline).
const T91E_HANDS = {
  S02: [[32,[17,489],[453,436],[202,290.5],280],[36,[23,489],[474,439],[206.3,287.4],290.9],[39,[11,479],[476,427],[209.5,285],299],[42,[-3,469],[482,420],[199.5,263.7],311.3],[45,[-13,458],[497,421],[189.4,242.4],323.6],[49,[-44,424],[494,393],[176,214],340]],
};

const fmt = v => JSON.stringify(v);
let out = `// riderdata.js (GENERATED by scripts/make-t15m-data.mjs from reference/keys.json - do not edit
// by hand): the chest angles and the hand targets of T15m. chest(f) interpolates the keys linearly
// and clamps at the ends, exactly like the chest line of check; hands(f) returns the two original
// mitten pixels for the frame (each interpolated between the nearest keys where that hand is not
// hidden, clamped at the ends; a hand hidden in every key of the shot is null) together with the
// original head box centre and width the gate maps them through.
// T86 (s390): HANDS_S05, HANDS_S14 and HANDS_S15 are HAND-TYPED from the task's measured rows;
// they differ from keys.json (S05 gains the 123/129 rows and right-hand pixels at 126/134 that
// keys.json does not gate, S14 gains 464/466, S15 gains 493-497/502-509/513 and the behind mark
// at 503-507). A row may carry a 6th element [behindL, behindR] (0/1): that arm goes up BEHIND
// the head there (the head hides the mitten; aimHands takes the FARTHER sphere root). scripts/
// make-t15m-data.mjs carries these rows as an explicit override table so a re-run reproduces
// this file. CHEST rows are NOT given by the task; CHEST_S10 / HANDS_S10 carry the jump rows
// make-t49-data.mjs patches on (keys.json jump) and are held as an override table too, so a
// single run of this script reproduces the typed file as well.
`;
for (const s of shots) {
  out += `export const CHEST_${s.id} = ${fmt(s.id === "S10" ? T86_S10.CHEST : s.chest)};\n`;
  out += `export const HANDS_${s.id} = ${fmt(T91E_HANDS[s.id] || T90_HANDS[s.id] || T86_HANDS[s.id] || (s.id === "S10" ? T86_S10.HANDS : s.hands))};\n`;
}
out += `
// linear interpolation over [[frame, value], ...], clamped at both ends (the chest gate's way)
function lin(keys, f) {
  const n = keys.length;
  if (!n) return null;
  if (f <= keys[0][0]) return keys[0][1];
  if (f >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 0;
  while (i < n - 2 && f > keys[i + 1][0]) i++;
  const [f0, v0] = keys[i], [f1, v1] = keys[i + 1];
  return v0 + (v1 - v0) * (f - f0) / (f1 - f0);
}

const CHEST = { ${shots.map(s => `${s.id}: CHEST_${s.id}`).join(", ")} };
const HANDS = { ${shots.map(s => `${s.id}: HANDS_${s.id}`).join(", ")} };

export function chestAt(id, f) {
  return lin(CHEST[id] || [], f);
}

// T73 PART 9: the share of each mitten that is HIDDEN (behind the body): 1 at a key where the hand
// is null, 0 at a key that shows it, linear between, clamped at the ends
export function hiddenShare(id, f) {
  const H = HANDS[id];
  if (!H || !H.length) return [0, 0];
  const hs = i => {
    const n = H.length;
    if (f <= H[0][0]) return H[0][i + 1] ? 0 : 1;
    if (f >= H[n - 1][0]) return H[n - 1][i + 1] ? 0 : 1;
    for (let j = 0; j < n - 1; j++) {
      if (f >= H[j][0] && f <= H[j + 1][0]) {
        const a = H[j][i + 1] ? 0 : 1, b = H[j + 1][i + 1] ? 0 : 1;
        if (a === b) return a;
        return a + (b - a) * (f - H[j][0]) / (H[j + 1][0] - H[j][0]);
      }
    }
    return 0;
  };
  return [hs(0), hs(1)];
}

// the two original mitten pixels for frame f of shot id, plus the original head box centre and
// width to map them through; a hand hidden (null) in the surrounding keys keeps the direction of
// its neighbours (the interpolation between the nearest keys where it is not hidden).
// T86: b = [behindL, behindR], the behind mark of the NEARER row (a step: for f between two rows
// the flag of the row with the smaller |f - rowFrame| counts; a tie takes the earlier row).
export function handsAt(id, f) {
  const H = HANDS[id];
  if (!H || !H.length) return null;
  const hand = i => {
    const vis = H.filter(h => h[i + 1]);
    if (!vis.length) return null;
    if (f <= vis[0][0]) return vis[0][i + 1];
    if (f >= vis[vis.length - 1][0]) return vis[vis.length - 1][i + 1];
    let a = vis[0], b = vis[vis.length - 1];
    for (let j = 0; j < vis.length - 1; j++) if (f >= vis[j][0] && f <= vis[j + 1][0]) { a = vis[j]; b = vis[j + 1]; break; }
    const t = a === b ? 0 : (f - a[0]) / (b[0] - a[0]);
    return [a[i + 1][0] + (b[i + 1][0] - a[i + 1][0]) * t, a[i + 1][1] + (b[i + 1][1] - a[i + 1][1]) * t];
  };
  // the head box of the surrounding hands keys (the gate only measures the keys themselves)
  let a = H[0], b = H[H.length - 1];
  for (let j = 0; j < H.length - 1; j++) if (f >= H[j][0] && f <= H[j + 1][0]) { a = H[j]; b = H[j + 1]; break; }
  const t = a === b ? 0 : (f - a[0]) / (b[0] - a[0]);
  const p = [a[3][0] + (b[3][0] - a[3][0]) * t, a[3][1] + (b[3][1] - a[3][1]) * t];
  const w = a[4] + (b[4] - a[4]) * t;
  // T86: the behind mark of the nearer row (rows in ascending frame; a strict < keeps the
  // earlier row on a tie)
  let nr = null;
  for (const h of H) { const d = Math.abs(f - h[0]); if (!nr || d < nr.d) nr = { h, d }; }
  const bf = (nr && nr.h[5]) || [0, 0];
  return { o: [hand(0), hand(1)], p, w, b: [bf[0] || 0, bf[1] || 0] };
}
`;
writeFileSync(join(ROOT, "src/riderdata.js"), out);
console.log(`wrote src/riderdata.js: ${shots.map(s => `${s.id}(${s.chest.length}c/${s.hands.length}h)`).join(" ")}`);