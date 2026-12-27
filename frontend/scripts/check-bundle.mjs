import { gzipSync } from "node:zlib";
import { readFile, readdir, stat } from "node:fs/promises";

const KIB = 1024;
const frontendUrl = new URL("../../custom_components/locklearn/frontend/", import.meta.url);
const fontsUrl = new URL("fonts/", frontendUrl);

// Caps of ADR-0059. Raising one needs a change to that ADR.
const budgets = [];
const check = (label, bytes, capKib) => budgets.push({ label, bytes, cap: capKib * KIB });

const bundle = await readFile(new URL("locklearn-panel.js", frontendUrl));
check("Panel bundle (gzip)", gzipSync(bundle, { level: 9 }).byteLength, 500);

for (const [name, cap] of [["locklearn-app.js", 25], ["locklearn-sw.js", 5]]) {
  const script = await readFile(new URL(name, frontendUrl));
  check(`Standalone ${name} (gzip)`, gzipSync(script, { level: 9 }).byteLength, cap);
}

const fonts = await Promise.all(
  (await readdir(fontsUrl))
    .filter((name) => name.endsWith(".woff2"))
    .map(async (name) => ({ name, bytes: (await stat(new URL(name, fontsUrl))).size })),
);
if (fonts.length === 0) throw new Error("No bundled font found");
for (const { name, bytes } of fonts) check(`Font slice ${name}`, bytes, 120);

const pictogramsUrl = new URL("pictograms/", frontendUrl);
const pictograms = await Promise.all(
  (await readdir(pictogramsUrl)).map(async (name) => (await stat(new URL(name, pictogramsUrl))).size),
);
check("Largest pictogram", Math.max(...pictograms), 24);
check("All pictograms", pictograms.reduce((sum, bytes) => sum + bytes, 0), 3 * KIB);

const total = (list) => list.reduce((sum, { bytes }) => sum + bytes, 0);
// Worst first screen: titles, both kana slices and one kanji slice.
const kanji = fonts.filter(({ name }) => name.includes("-kanji-"));
const largestKanji = Math.max(0, ...kanji.map(({ bytes }) => bytes));
check(
  "Fonts of the first screen",
  total(fonts.filter((font) => !kanji.includes(font))) + largestKanji,
  200,
);
check("All bundled fonts", total(fonts), 4 * KIB);

for (const { label, bytes, cap } of budgets) {
  const exceeded = bytes >= cap;
  console.log(`${exceeded ? "FAIL" : "ok  "} ${label}: ${bytes} / ${cap} bytes`);
  if (exceeded) process.exitCode = 1;
}
