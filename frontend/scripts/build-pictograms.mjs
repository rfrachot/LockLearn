/**
 * Builds the bundled pictograms from a pinned Mulberry Symbols release (ADR-0066):
 *
 *   node scripts/build-pictograms.mjs path/to/mulberry-symbols.zip
 *
 * `src/pictograms.json` names the symbols and the words they illustrate. Each symbol
 * is drawn by Chromium as an image, where SVG scripts and links are inert, and
 * saved as WebP: no SVG is shipped.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import { inflateRawSync } from "node:zlib";

import { chromium } from "@playwright/test";

const SHA256 = "9da3f23a17bd71aec3c94eae9a3367e977e7b65d3d7feeaadb3f4690182aa05b";
const SIZE = 256;
const QUALITY = 0.85;
const output = new URL("../../custom_components/locklearn/frontend/pictograms/", import.meta.url);

const zip = await readFile(process.argv[2]);
const digest = createHash("sha256").update(zip).digest("hex");
if (digest !== SHA256) throw new Error(`Unexpected archive: ${digest}`);

/** Files of a ZIP archive, from its central directory: name → content reader. */
function filesOf(archive) {
  const files = new Map();
  const end = archive.lastIndexOf(Buffer.from("PK\x05\x06"));
  let at = archive.readUInt32LE(end + 16);
  for (let left = archive.readUInt16LE(end + 10); left > 0; left -= 1) {
    const method = archive.readUInt16LE(at + 10);
    const size = archive.readUInt32LE(at + 20);
    const nameLength = archive.readUInt16LE(at + 28);
    const local = archive.readUInt32LE(at + 42);
    files.set(archive.toString("utf8", at + 46, at + 46 + nameLength), () => {
      const start =
        local + 30 + archive.readUInt16LE(local + 26) + archive.readUInt16LE(local + 28);
      const data = archive.subarray(start, start + size);
      return method === 0 ? data : inflateRawSync(data);
    });
    at += 46 + nameLength + archive.readUInt16LE(at + 30) + archive.readUInt16LE(at + 32);
  }
  return files;
}

const { words } = JSON.parse(
  await readFile(new URL("../src/pictograms.json", import.meta.url), "utf8"),
);
const files = filesOf(zip);
await mkdir(output, { recursive: true });
for (const name of await readdir(output)) {
  if (name.endsWith(".webp")) await unlink(new URL(name, output));
}

const browser = await chromium.launch();
const page = await (await browser.newContext({ offline: true })).newPage();
let total = 0;
for (const symbol of Object.keys(words)) {
  const svg = files.get(`EN-symbols/${symbol}.svg`);
  if (svg === undefined) throw new Error(`Unknown symbol: ${symbol}`);
  const image = await page.evaluate(
    async ({ source, size, quality }) => {
      const drawing = new Image();
      drawing.src = `data:image/svg+xml;base64,${source}`;
      await drawing.decode();
      const scale = size / Math.max(drawing.naturalWidth, drawing.naturalHeight);
      const [width, height] = [drawing.naturalWidth * scale, drawing.naturalHeight * scale];
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      canvas
        .getContext("2d")
        .drawImage(drawing, (size - width) / 2, (size - height) / 2, width, height);
      return canvas.toDataURL("image/webp", quality).split(",")[1];
    },
    { source: svg().toString("base64"), size: SIZE, quality: QUALITY },
  );
  const bytes = Buffer.from(image, "base64");
  total += bytes.length;
  // Same rule as `pictogramFile` in `src/illustrations.ts`.
  await writeFile(new URL(`${symbol.replace(/[^A-Za-z0-9]+/g, "-")}.webp`, output), bytes);
}
await browser.close();
console.log(`${Object.keys(words).length} pictograms, ${Math.round(total / 1024)} KiB`);
