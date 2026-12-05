// Writes one standalone SVG per villager to public/characters/ (for decks, slides, etc.).
//   node scripts/export-characters.mjs [mood] [pose]
import { writeFileSync } from "node:fs";
import { CAST, villagerSvg } from "../src/villagers.js";

const [mood = "happy", pose = "idle"] = process.argv.slice(2);
for (const id of Object.keys(CAST)) {
  const svg = villagerSvg(id, { mood, pose })
    .trim()
    .replace('<svg class="', '<svg width="400" height="600" class="')
    .replace(/<g class="v-mouth-talk">/, '<g class="v-mouth-talk" display="none">');
  writeFileSync(new URL(`../public/characters/${id}.svg`, import.meta.url), `${svg}\n`);
}
console.log(`Exported ${Object.keys(CAST).length} characters (${mood}, ${pose}).`);
