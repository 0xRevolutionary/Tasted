// Captures every page (finished state) and builds contact-sheet.png.
//   npm run dev -- --port 5175   (in another terminal)
//   node scripts/capture.mjs [http://127.0.0.1:5175] [outDir]
import { chromium } from "playwright";
import { mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const base = process.argv[2] || "http://127.0.0.1:5175";
const out = resolve(process.argv[3] || "captures");
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

await page.goto(base);
await page.waitForTimeout(800);
await page.screenshot({ path: `${out}/00-cover.png` });

const total = await page.evaluate(() => window.__comic.steps.length);
const shots = [`${out}/00-cover.png`];
for (let i = 1; i <= total; i += 1) {
  await page.goto(`${base}/?page=${i}&instant=1`);
  await page.waitForTimeout(1800); // title cards slam in over ~1.5 s
  const file = `${out}/${String(i).padStart(2, "0")}.png`;
  await page.screenshot({ path: file });
  shots.push(file);
}

const titles = await page.evaluate(() => window.__comic.steps.map((s) => `${s.chapter} — ${s.title}`));
const cells = shots
  .map((file, i) => `<figure><img src="data:image/png;base64,${readFileSync(file).toString("base64")}"><figcaption>${i === 0 ? "Cover" : `${String(i).padStart(2, "0")} · ${titles[i - 1]}`}</figcaption></figure>`)
  .join("");
await page.setViewportSize({ width: 2000, height: 1700 });
await page.setContent(`<style>
  body{margin:0;padding:24px;background:#0a1133;font:600 20px system-ui;color:#fff}
  h1{margin:0 0 18px;font-size:34px}
  .g{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
  figure{margin:0;background:#142266;border-radius:6px;overflow:hidden}
  img{width:100%;display:block}figcaption{padding:8px 12px}
</style><h1>Tasted — comic story (chapters 1–3)</h1><div class="g">${cells}</div>`);
await page.waitForTimeout(500);
const height = await page.evaluate(() => document.body.scrollHeight);
await page.setViewportSize({ width: 2000, height });
await page.screenshot({ path: resolve("contact-sheet.png") });
await browser.close();
if (errors.length) {
  console.error("Console errors:\n" + errors.join("\n"));
  process.exitCode = 1;
}
console.log(`Captured ${shots.length} images to ${out}`);
